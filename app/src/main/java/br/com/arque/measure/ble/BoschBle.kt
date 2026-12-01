package br.com.arque.measure.ble

import br.com.arque.measure.i18n.tr

import android.Manifest
import android.annotation.SuppressLint
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothGatt
import android.bluetooth.BluetoothGattCallback
import android.bluetooth.BluetoothGattCharacteristic
import android.bluetooth.BluetoothGattDescriptor
import android.bluetooth.BluetoothManager
import android.bluetooth.BluetoothProfile
import android.bluetooth.BluetoothSocket
import android.bluetooth.BluetoothStatusCodes
import android.bluetooth.le.ScanCallback
import android.bluetooth.le.ScanResult
import android.bluetooth.le.ScanSettings
import android.content.BroadcastReceiver
import android.content.Intent
import android.content.IntentFilter
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.ParcelUuid
import androidx.core.content.ContextCompat
import br.com.arque.measure.model.MeasureSource
import br.com.arque.measure.model.Reading
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import java.util.UUID

enum class BleState { UNAVAILABLE, OFF, NO_PERMISSION, IDLE, SCANNING, CONNECTING, CONNECTED, ERROR }

/** [known] = algum perfil reconhece o anúncio (fica no topo da lista). [unnamed] = o sistema não entregou nome. */
data class FoundDevice(val name: String, val address: String, val rssi: Int, val known: Boolean = true, val unnamed: Boolean = false,
    /** Achada pelo Bluetooth clássico (conecta por serial, não por BLE). */
    val classic: Boolean = false,
)

/**
 * Conexão BLE real com trenas. Busca e conexão não sabem de marca: quem interpreta a medida é o
 * perfil ([TrenaPerfis]). Sem perfil, conecta em modo diagnóstico e não entrega medida. Não gera leituras de mentira: toda [Reading] emitida vem
 * de um quadro recebido da trena. Veja [BoschProtocol] sobre o que ainda não foi validado.
 */
@SuppressLint("MissingPermission")
class BoschBle(private val context: Context) {
    private val main = Handler(Looper.getMainLooper())
    private val prefs = context.getSharedPreferences("ble", Context.MODE_PRIVATE)
    private val manager = context.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager
    private val adapter: BluetoothAdapter? get() = manager?.adapter

    private val _state = MutableStateFlow(BleState.IDLE)
    val state: StateFlow<BleState> = _state.asStateFlow()

    private val _message = MutableStateFlow("")
    val message: StateFlow<String> = _message.asStateFlow()

    private val _deviceName = MutableStateFlow<String?>(null)
    val deviceName: StateFlow<String?> = _deviceName.asStateFlow()

    private val _found = MutableStateFlow<List<FoundDevice>>(emptyList())
    val found: StateFlow<List<FoundDevice>> = _found.asStateFlow()

    /** Últimos quadros brutos (hex) para diagnóstico. */
    private val _log = MutableStateFlow<List<String>>(emptyList())
    val log: StateFlow<List<String>> = _log.asStateFlow()

    /** O que a tela mostra depois de conectar (aguardando medida, medida recebida, leitura não compatível). */
    private val _fase = MutableStateFlow(TrenaFase.NENHUMA)
    val fase: StateFlow<TrenaFase> = _fase.asStateFlow()

    /** Última medida recebida nesta conexão, em mm (só para mostrar na tela; não grava nada). */
    private val _lastMm = MutableStateFlow<Double?>(null)
    val lastMm: StateFlow<Double?> = _lastMm.asStateFlow()

    /** Perfil da trena conectada (null enquanto não leu os serviços). */
    @Volatile private var perfil: TrenaPerfil? = null

    /** Descarta transmissão repetida e o que chega logo depois de conectar/reconectar (D3, 01/12/2026). */
    private val filtro = TrenaFiltro()

    /** true = conectada por Bluetooth clássico com perfil que tem comando de pedir medida (botão de teste na tela). */
    private val _podePedirMedida = MutableStateFlow(false)
    val podePedirMedida: StateFlow<Boolean> = _podePedirMedida.asStateFlow()

    private val _readings = MutableSharedFlow<Reading>(extraBufferCapacity = 32)
    val readings: SharedFlow<Reading> = _readings.asSharedFlow()

    private var gatt: BluetoothGatt? = null
    private var userDisconnected = false
    private var reconnectAttempts = 0
    private var scanning = false

    val lastAddress: String? get() = prefs.getString("last_address", null)

    fun requiredPermissions(): Array<String> =
        if (Build.VERSION.SDK_INT >= 31) {
            arrayOf(Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT)
        } else {
            arrayOf(Manifest.permission.ACCESS_FINE_LOCATION)
        }

    fun hasPermissions(): Boolean = requiredPermissions().all {
        ContextCompat.checkSelfPermission(context, it) == PackageManager.PERMISSION_GRANTED
    }

    /** Atualiza o estado se o Bluetooth está indisponível, desligado ou sem permissão. */
    fun checkAvailability(): Boolean {
        val a = adapter
        when {
            a == null || !context.packageManager.hasSystemFeature(PackageManager.FEATURE_BLUETOOTH_LE) -> {
                setState(BleState.UNAVAILABLE, tr("Este aparelho não tem Bluetooth LE"))
                return false
            }
            !hasPermissions() -> {
                setState(BleState.NO_PERMISSION, tr("Permissão de Bluetooth necessária"))
                return false
            }
            !a.isEnabled -> {
                setState(BleState.OFF, tr("Bluetooth desligado"))
                return false
            }
        }
        if (_state.value in listOf(BleState.UNAVAILABLE, BleState.OFF, BleState.NO_PERMISSION)) {
            setState(BleState.IDLE, "")
        }
        return true
    }

    private fun setState(s: BleState, msg: String = _message.value) {
        _state.value = s
        _message.value = msg
    }

    // ---- varredura ----

    private var scanAll = false

    private val scanCallback = object : ScanCallback() {
        override fun onScanResult(callbackType: Int, result: ScanResult) {
            val rawName = result.scanRecord?.deviceName ?: result.device.name
            val uuids = result.scanRecord?.serviceUuids.orEmpty().map { it.uuid.toString() }
            // Trena multimarca (01/12/2026): o perfil só destaca a trena na lista; não é mais condição para conectar.
            val prof = TrenaPerfis.doAnuncio(rawName, uuids)
            if (!scanAll && prof == null) return
            val name = rawName?.takeIf { it.isNotBlank() }
                ?: if (prof != null) tr("Bosch ({0})", result.device.address.takeLast(5)) else tr("Sem nome ({0})", result.device.address.takeLast(5))
            val d = FoundDevice(name, result.device.address, result.rssi, known = prof != null, unnamed = rawName.isNullOrBlank())
            // reconhecidas primeiro; dentro de cada grupo, a mais perto primeiro
            addFound(d)
        }

        override fun onScanFailed(errorCode: Int) {
            scanning = false
            setState(BleState.ERROR, tr("Falha na busca (código {0})", errorCode))
        }
    }

    private fun addFound(d: FoundDevice) {
        _found.value = (_found.value.filter { it.address != d.address || it.classic != d.classic } + d)
            .sortedWith(compareByDescending<FoundDevice> { it.known }.thenByDescending { it.rssi })
    }

    // ---- busca por Bluetooth clássico (D1, Adauto 01/12/2026): roda junto com a busca BLE ----

    private fun classicFound(dev: BluetoothDevice, nomeExtra: String?, rssi: Int) {
        // aparelho só-BLE já aparece pela busca BLE
        if (runCatching { dev.type }.getOrNull() == BluetoothDevice.DEVICE_TYPE_LE) return
        val rawName = nomeExtra ?: runCatching { dev.name }.getOrNull()
        val known = PerfilBoschSerial.reconheceNome(rawName)
        if (!scanAll && !known) return
        val name = rawName?.takeIf { it.isNotBlank() } ?: tr("Sem nome ({0})", dev.address.takeLast(5))
        main.post { if (scanning) addFound(FoundDevice(name, dev.address, rssi, known = known, unnamed = rawName.isNullOrBlank(), classic = true)) }
    }

    private val classicReceiver = object : BroadcastReceiver() {
        override fun onReceive(c: Context, i: Intent) {
            if (i.action != BluetoothDevice.ACTION_FOUND) return
            val dev = if (Build.VERSION.SDK_INT >= 33) {
                i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE, BluetoothDevice::class.java)
            } else {
                @Suppress("DEPRECATION") i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE)
            } ?: return
            classicFound(dev, i.getStringExtra(BluetoothDevice.EXTRA_NAME), i.getShortExtra(BluetoothDevice.EXTRA_RSSI, (-100).toShort()).toInt())
        }
    }
    private var classicRegistered = false

    private fun startClassicDiscovery() {
        val a = adapter ?: return
        runCatching {
            if (!classicRegistered) {
                // EXPORTADO de propósito (01/12/2026, revisão do Code 1): abaixo do Android 13 o "não exportado" do androidx exige uma
                // permissão do próprio app, que o processo do Bluetooth não tem, e a busca clássica ficaria sem receber nada.
                // ACTION_FOUND é transmissão protegida do sistema: outro app não consegue enviá-la.
                ContextCompat.registerReceiver(context, classicReceiver, IntentFilter(BluetoothDevice.ACTION_FOUND), ContextCompat.RECEIVER_EXPORTED)
                classicRegistered = true
            }
            // já pareadas no tablet (a GLM por clássico costuma estar aqui)
            a.bondedDevices?.forEach { classicFound(it, null, -100) }
            if (a.isDiscovering) a.cancelDiscovery()
            a.startDiscovery()
        }.onFailure { addLog(tr("Busca por Bluetooth clássico não iniciou: {0}", it.message ?: "?")) }
    }

    private fun stopClassicDiscovery() {
        runCatching { adapter?.cancelDiscovery() }
        if (classicRegistered) {
            runCatching { context.unregisterReceiver(classicReceiver) }
            classicRegistered = false
        }
    }

    fun startScan(all: Boolean = false) {
        if (!checkAvailability()) return
        scanAll = all
        val scanner = adapter?.bluetoothLeScanner ?: run {
            setState(BleState.ERROR, tr("Scanner Bluetooth indisponível"))
            return
        }
        if (scanning) return
        _found.value = emptyList()
        scanning = true
        setState(BleState.SCANNING, if (all) tr("Procurando todos os dispositivos BLE…") else tr("Procurando trenas…"))
        scanner.startScan(null, ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build(), scanCallback)
        startClassicDiscovery()
        main.postDelayed({ stopScan() }, SCAN_TIMEOUT_MS)
    }

    fun stopScan() {
        if (!scanning) return
        scanning = false
        runCatching { adapter?.bluetoothLeScanner?.stopScan(scanCallback) }
        stopClassicDiscovery()
        if (_state.value == BleState.SCANNING) {
            setState(BleState.IDLE, if (_found.value.isEmpty()) tr("Nenhuma trena encontrada") else "")
        }
    }

    // ---- conexão ----

    private var pendingAddress: String? = null
    private val ops = ArrayDeque<(BluetoothGatt) -> Boolean>()
    private var notifyEnabled = 0
    private var bondRequested = false

    private fun addLog(line: String) {
        main.post { _log.value = (listOf(line) + _log.value).take(LOG_SIZE) }
    }

    private val bondReceiver = object : BroadcastReceiver() {
        override fun onReceive(c: Context, i: Intent) {
            val dev = if (Build.VERSION.SDK_INT >= 33) {
                i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE, BluetoothDevice::class.java)
            } else {
                @Suppress("DEPRECATION") i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE)
            } ?: return
            if (dev.address != pendingAddress) return
            val st = i.getIntExtra(BluetoothDevice.EXTRA_BOND_STATE, BluetoothDevice.ERROR)
            if (st == BluetoothDevice.BOND_BONDED) {
                addLog(tr("Pareamento concluído; reconectando"))
                pendingAddress?.let { main.postDelayed({ connect(it, _deviceName.value) }, 800) }
            } else if (st == BluetoothDevice.BOND_NONE && bondRequested) {
                bondRequested = false
                setState(BleState.ERROR, tr("Pareamento recusado ou cancelado") + ". " + tr("Pareie a trena nos Ajustes do aparelho (Bluetooth) e toque em Conectar de novo."))
            }
        }
    }
    private var receiverRegistered = false

    private fun registerBondReceiver() {
        if (receiverRegistered) return
        ContextCompat.registerReceiver(
            context, bondReceiver, IntentFilter(BluetoothDevice.ACTION_BOND_STATE_CHANGED), ContextCompat.RECEIVER_NOT_EXPORTED,
        )
        receiverRegistered = true
    }

    fun connect(address: String, name: String? = null) {
        if (!checkAvailability()) return
        stopScan()
        val device: BluetoothDevice = runCatching { adapter!!.getRemoteDevice(address) }.getOrElse {
            setState(BleState.ERROR, tr("Endereço inválido"))
            return
        }
        registerBondReceiver()
        userDisconnected = false
        pendingAddress = address
        closeGatt()
        closeSerial()
        filtro.desconectou() // nada vira medida até a preparação da conexão terminar
        perfil = null
        _fase.value = TrenaFase.NENHUMA
        _lastMm.value = null
        _deviceName.value = name ?: device.name
        prefs.edit().putString("last_address", address).putString("last_name", _deviceName.value).putBoolean("last_classic", false).apply()
        setState(BleState.CONNECTING, tr("Conectando…"))
        addLog(tr("Conectando a {0}", address))
        gatt = if (Build.VERSION.SDK_INT >= 23) {
            device.connectGatt(context, false, callback, BluetoothDevice.TRANSPORT_LE)
        } else {
            device.connectGatt(context, false, callback)
        }
    }

    fun reconnectLast() {
        val a = lastAddress ?: return
        val n = prefs.getString("last_name", null)
        if (prefs.getBoolean("last_classic", false)) connectClassic(a, n) else connect(a, n)
    }

    /** Conecta à trena escolhida na lista, pelo transporte em que ela foi achada. */
    fun connect(d: FoundDevice) = if (d.classic) connectClassic(d.address, d.name) else connect(d.address, d.name)

    // ---- conexão por Bluetooth clássico (serial RFCOMM) · D1, Adauto 01/12/2026 ----

    @Volatile private var serial: BluetoothSocket? = null

    /** Socket de uma tentativa clássica ainda no connect() (para poder cancelar). */
    @Volatile private var serialTentando: BluetoothSocket? = null

    /**
     * Número da tentativa de conexão clássica. Cada Conectar, troca de trena ou Desconectar soma 1; a thread de uma
     * tentativa antiga vê que o número mudou e fecha o socket dela sem tocar em nada (auditoria do Code 1, 01/12/2026:
     * os perfis são `object`, então comparar o perfil não separa duas tentativas).
     */
    private val tentativas = TrenaTentativas()

    /** Fecha a conexão clássica e cancela qualquer tentativa em andamento. */
    private fun closeSerial() {
        tentativas.nova()
        val s = serial
        val t = serialTentando
        serial = null
        serialTentando = null
        _podePedirMedida.value = false
        runCatching { s?.close() }
        runCatching { t?.close() } // destrava o connect() da tentativa antiga
    }

    private fun agora() = android.os.SystemClock.elapsedRealtime()

    fun connectClassic(address: String, name: String? = null) {
        if (!checkAvailability()) return
        stopScan()
        val device: BluetoothDevice = runCatching { adapter!!.getRemoteDevice(address) }.getOrElse {
            setState(BleState.ERROR, tr("Endereço inválido"))
            return
        }
        userDisconnected = false
        pendingAddress = null // a nova tentativa automática é só do BLE
        main.removeCallbacksAndMessages(null)
        ops.clear()
        closeGatt()
        closeSerial()
        filtro.desconectou()
        val g = tentativas.nova() // esta tentativa é a dona desta geração
        val nome = name ?: runCatching { device.name }.getOrNull()
        val prof = TrenaPerfis.doSerial(nome)
        perfil = prof
        _fase.value = TrenaFase.NENHUMA
        _lastMm.value = null
        _deviceName.value = nome
        prefs.edit().putString("last_address", address).putString("last_name", nome).putBoolean("last_classic", true).apply()
        setState(BleState.CONNECTING, tr("Conectando por Bluetooth clássico…"))
        addLog(tr("Conectando a {0} (Bluetooth clássico)", address))
        addLog(if (prof.interpretaMedida) tr("Perfil de leitura: {0}", prof.nome) else tr("Sem perfil de leitura conhecido: só diagnóstico"))
        runCatching { device.uuids }.getOrNull()?.forEach { addLog("SDP ${it.uuid}") }
        Thread({
            runCatching { adapter?.cancelDiscovery() }
            var sock: BluetoothSocket? = null
            val modos = listOf<Pair<String, () -> BluetoothSocket>>(
                "serial" to { device.createRfcommSocketToServiceRecord(SPP_UUID) },
                "serial sem pareamento" to { device.createInsecureRfcommSocketToServiceRecord(SPP_UUID) },
            )
            for ((rotulo, abre) in modos) {
                if (!tentativas.vale(g)) return@Thread
                var s: BluetoothSocket? = null
                try {
                    s = abre()
                    serialTentando = s
                    if (!tentativas.vale(g)) { runCatching { s.close() }; return@Thread } // cancelaram entre abrir e guardar
                    s.connect()
                    sock = s
                    addLog(tr("Conectado por {0}", rotulo))
                    break
                } catch (e: Exception) {
                    addLog(tr("Não conectou por {0}: {1}", rotulo, e.message ?: e.javaClass.simpleName))
                    runCatching { s?.close() }
                }
            }
            val sk = sock
            if (sk == null) {
                main.post {
                    if (tentativas.vale(g)) {
                        setState(BleState.ERROR, tr("Não conectou por Bluetooth clássico. Ligue a trena, pareie nos Ajustes do aparelho se pedir e chegue perto. Veja o diagnóstico."))
                    }
                }
                return@Thread
            }
            // Adotar o socket só na thread principal e só se esta ainda for a tentativa atual; senão fecha e sai.
            // 0 = esperando · 1 = adotado · 2 = abandonado. O disconnect() limpa a fila da thread principal, então o
            // pedido de adoção pode nunca rodar: por isso a espera tem limite e quem chegar primeiro decide.
            val adocao = AdocaoSocket()
            val pronto = java.util.concurrent.CountDownLatch(1)
            main.post {
                if (adocao.adota(tentativas.vale(g))) {
                    serialTentando = null
                    serial = sk
                }
                pronto.countDown()
            }
            runCatching { pronto.await(5, java.util.concurrent.TimeUnit.SECONDS) }
            if (adocao.abandona()) { runCatching { sk.close() }; return@Thread }
            main.post {
                if (!tentativas.vale(g) || serial !== sk) return@post
                filtro.conectou(agora())
                _fase.value = TrenaLeitor.faseAoConectar(prof, 1)
                _podePedirMedida.value = prof.comandoMedirSerial != null
                setState(
                    BleState.CONNECTED,
                    if (prof.interpretaMedida && prof.homologado) tr("Conectada. Meça com a trena.")
                    else tr("Esta trena ainda não tem leitura compatível. Meça e veja o diagnóstico abaixo: nada é gravado na folha."),
                )
            }
            val montador = SerialMontador(prof)
            val buf = ByteArray(256)
            try {
                val inp = sk.inputStream
                while (true) {
                    val n = inp.read(buf)
                    if (n < 0) break
                    if (!tentativas.vale(g)) break
                    if (n > 0) montador.recebe(buf.copyOf(n)).forEach { handleFrame("serial", it, nome) }
                }
            } catch (_: Exception) {
            }
            runCatching { sk.close() }
            main.post {
                if (tentativas.vale(g) && serial === sk) {
                    closeSerial()
                    addLog(tr("Desconectado (Bluetooth clássico)"))
                    _fase.value = TrenaFase.NENHUMA
                    if (!userDisconnected) setState(BleState.ERROR, tr("A conexão por Bluetooth clássico caiu. Toque em Última trena para conectar de novo."))
                }
            }
        }, "trena-serial").start()
    }

    /** Botão de teste do diagnóstico: pede uma medida à trena pelo serial (o laser dispara). Não grava nada na folha em modelo não homologado. */
    fun pedirMedidaSerial() {
        val sk = serial ?: return
        val cmd = perfil?.comandoMedirSerial ?: return
        Thread({
            val ok = runCatching { sk.outputStream.write(cmd); sk.outputStream.flush() }.isSuccess
            addLog(if (ok) tr("Pedido de medida enviado: {0}", BoschProtocol.toHex(cmd)) else tr("Falha ao enviar o pedido de medida"))
        }, "trena-serial-cmd").start()
    }

    fun disconnect() {
        userDisconnected = true
        main.removeCallbacksAndMessages(null)
        ops.clear()
        closeGatt()
        closeSerial()
        filtro.desconectou()
        perfil = null
        _fase.value = TrenaFase.NENHUMA
        _lastMm.value = null
        _deviceName.value = null
        setState(BleState.IDLE, "")
    }

    private fun closeGatt() {
        runCatching { gatt?.disconnect() }
        runCatching { gatt?.close() }
        gatt = null
    }

    private fun propsText(p: Int): String = buildList {
        if (p and BluetoothGattCharacteristic.PROPERTY_READ != 0) add("ler")
        if (p and BluetoothGattCharacteristic.PROPERTY_WRITE != 0) add("escrever")
        if (p and BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE != 0) add("escrever-sem-resp")
        if (p and BluetoothGattCharacteristic.PROPERTY_NOTIFY != 0) add("notificar")
        if (p and BluetoothGattCharacteristic.PROPERTY_INDICATE != 0) add("indicar")
    }.joinToString(",")

    /** Executa a próxima operação da fila (ligar indicações, enviar comando) ou conclui a conexão. */
    private fun nextOp(g: BluetoothGatt) {
        while (ops.isNotEmpty()) {
            val op = ops.removeFirst()
            if (op(g)) return // operação iniciada: o callback chama nextOp de novo
        }
        val p = perfil ?: PerfilDiagnostico
        if (p.interpretaMedida) {
            if (notifyEnabled > 0) {
                filtro.conectou(agora())
                _fase.value = TrenaFase.AGUARDANDO_MEDIDA
                setState(BleState.CONNECTED, tr("Conectada. Meça com a trena."))
            } else {
                setState(BleState.ERROR, tr("Conectou, mas não foi possível ativar o recebimento de medidas"))
            }
        } else {
            // sem perfil: fica conectada só para diagnóstico; nenhuma medida vai para a folha
            filtro.conectou(agora())
            _fase.value = TrenaLeitor.faseAoConectar(p, notifyEnabled)
            setState(BleState.CONNECTED, tr("Esta trena ainda não tem leitura compatível. Meça e veja o diagnóstico abaixo: nada é gravado na folha."))
        }
    }

    private fun needsBond(status: Int) = status == 5 || status == 15 || status == 137

    private fun requestBond(g: BluetoothGatt) {
        if (bondRequested) return
        bondRequested = true
        addLog(tr("A trena pediu pareamento; confirme na tela do celular"))
        setState(BleState.CONNECTING, tr("Pareando… confirme no celular e, se pedir, na trena"))
        g.device.createBond()
    }

    private val callback = object : BluetoothGattCallback() {
        override fun onConnectionStateChange(g: BluetoothGatt, status: Int, newState: Int) {
            main.post {
                if (newState == BluetoothProfile.STATE_CONNECTED && status == BluetoothGatt.GATT_SUCCESS) {
                    reconnectAttempts = 0
                    setState(BleState.CONNECTING, tr("Descobrindo serviços…"))
                    addLog(tr("Conectado ao GATT; descobrindo serviços"))
                    main.postDelayed({ if (gatt === g) g.discoverServices() }, 600)
                } else {
                    addLog(tr("Desconectado (status {0})", status))
                    if (gatt === g) _fase.value = TrenaFase.NENHUMA
                    runCatching { g.close() }
                    if (gatt === g) gatt = null
                    val addr = pendingAddress
                    if (!userDisconnected && reconnectAttempts < MAX_RECONNECTS && addr != null && !bondRequested) {
                        reconnectAttempts++
                        setState(BleState.CONNECTING, tr("Tentando de novo ({0}/{1})… status {2}", reconnectAttempts, MAX_RECONNECTS, status))
                        main.postDelayed({ if (!userDisconnected) connect(addr, _deviceName.value) }, RECONNECT_DELAY_MS)
                    } else if (!userDisconnected && !bondRequested) {
                        setState(BleState.ERROR, tr("Não conectou (status {0}). Ligue a trena, ative o Bluetooth nela e chegue perto.", status))
                    }
                }
            }
        }

        override fun onServicesDiscovered(g: BluetoothGatt, status: Int) {
            main.post {
                if (status != BluetoothGatt.GATT_SUCCESS) {
                    setState(BleState.ERROR, tr("Falha ao ler serviços (status {0})", status))
                    return@post
                }
                // diagnóstico: tudo que o aparelho expõe
                val todas = mutableListOf<Pair<GattChar, BluetoothGattCharacteristic>>()
                g.services.forEach { svc ->
                    val sid = svc.uuid.toString()
                    addLog("SERVIÇO $sid")
                    svc.characteristics.forEach { ch ->
                        addLog("  char ${ch.uuid} [${propsText(ch.properties)}]")
                        val avisa = ch.properties and (BluetoothGattCharacteristic.PROPERTY_INDICATE or BluetoothGattCharacteristic.PROPERTY_NOTIFY) != 0
                        val escreve = ch.properties and (BluetoothGattCharacteristic.PROPERTY_WRITE or BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE) != 0
                        todas += GattChar(sid, ch.uuid.toString(), avisa, escreve) to ch
                    }
                }
                // Trena multimarca (01/12/2026): sem perfil conhecido NÃO é mais erro; conecta em diagnóstico.
                val (prof, plano) = TrenaPerfis.doGatt(todas.map { it.first })
                perfil = prof
                addLog(if (prof.interpretaMedida) tr("Perfil de leitura: {0}", prof.nome) else tr("Sem perfil de leitura conhecido: só diagnóstico"))
                fun real(c: GattChar) = todas.first { it.first === c }.second
                prefs.edit().putString("last_address", g.device.address).putString("last_name", _deviceName.value ?: g.device.name).apply()
                notifyEnabled = 0
                ops.clear()
                plano.assinar.forEach { c -> val ch = real(c); ops += { gg -> enableIndications(gg, ch) } }
                plano.comandos.forEach { (c, cmd) -> val ch = real(c); ops += { gg -> writeCommand(gg, ch, cmd) } }
                nextOp(g)
            }
        }

        override fun onDescriptorWrite(g: BluetoothGatt, d: BluetoothGattDescriptor, status: Int) {
            main.post {
                if (status == BluetoothGatt.GATT_SUCCESS) {
                    notifyEnabled++
                    addLog(tr("Recebimento ligado em {0}", d.characteristic.uuid))
                } else {
                    addLog(tr("Falha ao ligar recebimento em {0} (status {1})", d.characteristic.uuid, status))
                    // D8 (Adauto/Chefe, 01/12/2026): a pessoa tocou em Conectar; se o aparelho exige pareamento, o sistema pede,
                    // com ou sem perfil. O app nunca pareia só por ter encontrado o aparelho na busca.
                    if (needsBond(status) && g.device.bondState == BluetoothDevice.BOND_NONE) {
                        ops.clear()
                        requestBond(g)
                        return@post
                    }
                }
                nextOp(g)
            }
        }

        override fun onCharacteristicWrite(g: BluetoothGatt, c: BluetoothGattCharacteristic, status: Int) {
            main.post {
                addLog(if (status == BluetoothGatt.GATT_SUCCESS) tr("Comando enviado em {0}", c.uuid) else tr("Falha ao enviar comando em {0} (status {1})", c.uuid, status))
                if (status != BluetoothGatt.GATT_SUCCESS && needsBond(status) && g.device.bondState == BluetoothDevice.BOND_NONE) {
                    ops.clear()
                    requestBond(g)
                    return@post
                }
                nextOp(g)
            }
        }

        // Android 13+
        override fun onCharacteristicChanged(g: BluetoothGatt, c: BluetoothGattCharacteristic, value: ByteArray) {
            handleFrame(c.uuid.toString(), value, g.device.name)
        }

        @Deprecated("Usado em Android 12 e anteriores")
        @Suppress("DEPRECATION")
        override fun onCharacteristicChanged(g: BluetoothGatt, c: BluetoothGattCharacteristic) {
            if (Build.VERSION.SDK_INT < 33) handleFrame(c.uuid.toString(), c.value ?: return, g.device.name)
        }
    }

    /** Liga indicação/notificação. Retorna true se a escrita foi iniciada (o callback continua a fila). */
    private fun enableIndications(g: BluetoothGatt, ch: BluetoothGattCharacteristic): Boolean {
        g.setCharacteristicNotification(ch, true)
        val cccd = ch.getDescriptor(UUID.fromString(BoschProtocol.CCCD_UUID)) ?: return false
        val useIndicate = ch.properties and BluetoothGattCharacteristic.PROPERTY_INDICATE != 0
        val value = if (useIndicate) BluetoothGattDescriptor.ENABLE_INDICATION_VALUE
        else BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE
        return if (Build.VERSION.SDK_INT >= 33) {
            g.writeDescriptor(cccd, value) == BluetoothStatusCodes.SUCCESS
        } else {
            @Suppress("DEPRECATION")
            run {
                cccd.value = value
                g.writeDescriptor(cccd)
            }
        }
    }

    private fun writeCommand(g: BluetoothGatt, ch: BluetoothGattCharacteristic, cmd: ByteArray): Boolean {
        val type = if (ch.properties and BluetoothGattCharacteristic.PROPERTY_WRITE != 0) {
            BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT
        } else {
            BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE
        }
        return if (Build.VERSION.SDK_INT >= 33) {
            g.writeCharacteristic(ch, cmd, type) == BluetoothStatusCodes.SUCCESS
        } else {
            @Suppress("DEPRECATION")
            run {
                ch.writeType = type
                ch.value = cmd
                g.writeCharacteristic(ch)
            }
        }
    }

    private fun handleFrame(charUuid: String, bytes: ByteArray, deviceName: String?) {
        val hex = BoschProtocol.toHex(bytes)
        // quem decide se o quadro vira medida é o perfil; sem perfil nunca vira (TrenaLeitor)
        val q = TrenaLeitor.processa(perfil ?: PerfilDiagnostico, charUuid, bytes, _fase.value)
        // D3: repetida em menos de 1 s, ou recebida até 1,5 s depois de conectar/reconectar, não vira medida
        val descartada = (q.mm != null || q.lidoMm != null) && !filtro.aceita(bytes, agora())
        val mm = if (descartada) null else q.mm
        main.post {
            _log.value = (listOf(if (descartada) q.linha + tr("  (ignorada: repetida ou logo depois de conectar)") else q.linha) + _log.value).take(LOG_SIZE)
            val tela = TrenaLeitor.telaDepois(TrenaTela(_fase.value, _lastMm.value), _state.value == BleState.CONNECTED, q, descartada)
            _fase.value = tela.fase
            _lastMm.value = tela.mm
        }
        if (mm != null) {
            _readings.tryEmit(
                Reading(
                    mm = mm,
                    source = MeasureSource.BLUETOOTH,
                    timeMs = System.currentTimeMillis(),
                    device = deviceName ?: _deviceName.value,
                    rawHex = hex,
                ),
            )
        }
    }

    companion object {
        private const val SCAN_TIMEOUT_MS = 20_000L
        private const val MAX_RECONNECTS = 5
        private const val RECONNECT_DELAY_MS = 3_000L
        private const val LOG_SIZE = 60
        /** Perfil serial padrão do Bluetooth clássico (SPP). */
        private val SPP_UUID: UUID = UUID.fromString("00001101-0000-1000-8000-00805f9b34fb")
    }
}
