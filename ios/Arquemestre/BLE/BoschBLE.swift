import Foundation
import CoreBluetooth
import Combine

enum BleState: String {
    case UNAVAILABLE, OFF, NO_PERMISSION, IDLE, SCANNING, CONNECTING, CONNECTED, ERROR
    var text: String {
        switch self {
        case .CONNECTED: return tr("Pronto")
        case .CONNECTING: return tr("Conectando…")
        case .SCANNING: return tr("Procurando ferramentas…")
        case .IDLE: return tr("Pronto")
        case .OFF: return tr("Bluetooth desligado")
        case .NO_PERMISSION: return tr("Falta permissão de Bluetooth")
        case .UNAVAILABLE: return tr("Bluetooth LE indisponível")
        case .ERROR: return tr("Erro")
        }
    }
}

struct FoundDevice: Identifiable, Equatable {
    var id: UUID
    var name: String
    var rssi: Int
    /// Algum perfil reconhece o anúncio (fica no topo da lista).
    var known: Bool = true
    /// O sistema não entregou nome.
    var unnamed: Bool = false
}

/// Conexão BLE real com trenas (CoreBluetooth). Busca e conexão não sabem de marca: quem interpreta a medida
/// é o perfil (`TrenaPerfis`). Sem perfil, conecta em modo diagnóstico e não entrega medida. Toda leitura vem de um quadro recebido da trena.
final class BoschBLE: NSObject, ObservableObject {
    @Published private(set) var state: BleState = .IDLE
    @Published private(set) var message = ""
    @Published private(set) var deviceName: String?
    @Published private(set) var found: [FoundDevice] = []
    @Published private(set) var log: [String] = []
    /// O que a tela mostra depois de conectar.
    @Published private(set) var fase: TrenaFase = .NENHUMA
    /// Última medida recebida nesta conexão, em mm (só para mostrar; não grava nada).
    @Published private(set) var lastMm: Double?
    private var perfil: TrenaPerfil?
    /// Descarta transmissão repetida e o que chega logo depois de conectar/reconectar (D3, 01/12/2026).
    private let filtro = TrenaFiltro()
    private var plano: PlanoGatt?
    private var todas: [(GattChar, CBCharacteristic)] = []

    var onReading: ((Reading) -> Void)?

    private var central: CBCentralManager?
    private var peripherals: [UUID: CBPeripheral] = [:]
    private var current: CBPeripheral?
    private var userDisconnected = false
    private var reconnectAttempts = 0
    private var scanAll = false
    private var wantScan = false
    private var pendingConnect: UUID?
    private var notifyEnabled = 0
    private var servicesLeft = 0
    private var candidates: [CBCharacteristic] = []
    private var scanTimer: Timer?

    private let d = UserDefaults.standard
    var lastId: UUID? { d.string(forKey: "ble.lastId").flatMap(UUID.init(uuidString:)) }
    var lastName: String? { d.string(forKey: "ble.lastName") }

    private func ensureCentral() -> CBCentralManager {
        if let c = central { return c }
        let c = CBCentralManager(delegate: self, queue: .main, options: [CBCentralManagerOptionShowPowerAlertKey: true])
        central = c
        return c
    }

    private func setState(_ s: BleState, _ msg: String? = nil) {
        state = s
        if let m = msg { message = m }
    }

    private func addLog(_ line: String) { log = Array(([line] + log).prefix(60)) }

    private func ready() -> Bool {
        let c = ensureCentral()
        switch c.state {
        case .poweredOn:
            if [.UNAVAILABLE, .OFF, .NO_PERMISSION].contains(state) { setState(.IDLE, "") }
            return true
        case .unauthorized: setState(.NO_PERMISSION, tr("Libere o Bluetooth para o Arquemestre em Ajustes › Privacidade › Bluetooth")); return false
        case .unsupported: setState(.UNAVAILABLE, tr("Este aparelho não tem Bluetooth LE")); return false
        case .poweredOff: setState(.OFF, tr("Ligue o Bluetooth")); return false
        default: return false // ainda iniciando: o delegate continua
        }
    }

    // ---- varredura ----
    func startScan(all: Bool = false) {
        scanAll = all
        wantScan = true
        guard ready() else { return }
        wantScan = false
        guard let c = central else { return }
        if c.isScanning { c.stopScan() }
        found = []
        setState(.SCANNING, all ? tr("Procurando todos os aparelhos BLE…") : tr("Procurando trenas…"))
        c.scanForPeripherals(withServices: nil, options: [CBCentralManagerScanOptionAllowDuplicatesKey: false])
        scanTimer?.invalidate()
        scanTimer = Timer.scheduledTimer(withTimeInterval: 20, repeats: false) { [weak self] _ in self?.stopScan() }
    }

    func stopScan() {
        scanTimer?.invalidate()
        guard let c = central, c.isScanning else { return }
        c.stopScan()
        if state == .SCANNING { setState(.IDLE, found.isEmpty ? tr("Nenhuma trena encontrada") : "") }
    }

    // ---- conexão ----
    func connect(_ id: UUID, name: String? = nil) {
        pendingConnect = id
        guard ready(), let c = central else { return }
        pendingConnect = nil
        stopScan()
        userDisconnected = false
        closeCurrent()
        perfil = nil; plano = nil; fase = .NENHUMA; lastMm = nil
        filtro.desconectou()
        let p = peripherals[id] ?? c.retrievePeripherals(withIdentifiers: [id]).first
        guard let per = p else { setState(.ERROR, tr("Trena não encontrada. Procure de novo.")); return }
        peripherals[id] = per
        current = per
        per.delegate = self
        deviceName = name ?? per.name
        d.set(id.uuidString, forKey: "ble.lastId"); d.set(deviceName, forKey: "ble.lastName")
        setState(.CONNECTING, tr("Conectando…"))
        addLog("Conectando a \(deviceName ?? id.uuidString)")
        c.connect(per, options: nil)
    }

    func reconnectLast() { if let id = lastId { connect(id, name: lastName) } }

    func disconnect() {
        userDisconnected = true
        closeCurrent()
        perfil = nil; plano = nil; fase = .NENHUMA; lastMm = nil
        filtro.desconectou()
        deviceName = nil
        setState(.IDLE, "")
    }

    private func closeCurrent() {
        if let p = current, let c = central { c.cancelPeripheralConnection(p) }
        current = nil
    }

    private func handleFrame(_ charUuid: String, _ bytes: [UInt8]) {
        let hex = BoschProtocol.toHex(bytes)
        // quem decide se o quadro vira medida é o perfil; sem perfil nunca vira (TrenaLeitor)
        let q = TrenaLeitor.processa(perfil ?? PerfilDiagnostico(), charUuid: charUuid, quadro: bytes, faseAtual: fase)
        // D3: repetida em menos de 1 s, ou recebida até 1,5 s depois de conectar/reconectar, não vira medida
        let descartada = (q.mm != nil || q.lidoMm != nil) && !filtro.aceita(bytes, TrenaFiltro.agoraMs())
        addLog(descartada ? q.linha + tr("  (ignorada: repetida ou logo depois de conectar)") : q.linha)
        let tela = TrenaLeitor.telaDepois(TrenaTela(fase: fase, mm: lastMm), conectada: state == .CONNECTED, q, descartada: descartada)
        fase = tela.fase
        lastMm = tela.mm
        let mm = descartada ? nil : q.mm
        if let v = mm {
            onReading?(Reading(mm: v, source: .BLUETOOTH, timeMs: nowMs(), device: deviceName, rawHex: hex))
        }
    }

    private func finishSetup(_ p: CBPeripheral) {
        // Trena multimarca (01/12/2026): sem perfil conhecido NÃO é mais erro; conecta em diagnóstico.
        let (prof, pl) = TrenaPerfis.doGatt(todas.map { $0.0 })
        perfil = prof; plano = pl
        addLog(prof.interpretaMedida ? tr("Perfil de leitura: {0}", prof.nome) : tr("Sem perfil de leitura conhecido: só diagnóstico"))
        func real(_ c: GattChar) -> CBCharacteristic? { todas.first { $0.0 == c }?.1 }
        notifyEnabled = 0
        let notifiers = pl.assinar.compactMap(real)
        candidates = pl.comandos.compactMap { real($0.0) }
        for ch in notifiers { p.setNotifyValue(true, for: ch) }
        if !prof.interpretaMedida {
            // fica conectada só para diagnóstico; nenhuma medida vai para a folha
            filtro.conectou(TrenaFiltro.agoraMs())
            fase = .LEITURA_NAO_COMPATIVEL
            setState(.CONNECTED, tr("Esta trena ainda não tem leitura compatível. Meça e veja o diagnóstico abaixo: nada é gravado na folha."))
        } else if notifiers.isEmpty { setState(.ERROR, tr("Conectou, mas não foi possível ativar o recebimento de medidas")) }
    }

    private func sendAutosync(_ p: CBPeripheral) {
        for (c, bytes) in plano?.comandos ?? [] {
            guard let ch = todas.first(where: { $0.0 == c })?.1 else { continue }
            let cmd = Data(bytes)
            if ch.properties.contains(.write) { p.writeValue(cmd, for: ch, type: .withResponse) }
            else if ch.properties.contains(.writeWithoutResponse) { p.writeValue(cmd, for: ch, type: .withoutResponse); addLog("Comando enviado em \(ch.uuid.uuidString)") }
        }
    }
}

extension BoschBLE: CBCentralManagerDelegate {
    func centralManagerDidUpdateState(_ c: CBCentralManager) {
        if ready() {
            if wantScan { startScan(all: scanAll) }
            if let id = pendingConnect { connect(id) }
        }
    }

    func centralManager(_ c: CBCentralManager, didDiscover p: CBPeripheral, advertisementData ad: [String: Any], rssi: NSNumber) {
        let rawName = (ad[CBAdvertisementDataLocalNameKey] as? String) ?? p.name
        let uuids = ((ad[CBAdvertisementDataServiceUUIDsKey] as? [CBUUID]) ?? []).map(\.uuidString)
        // Trena multimarca (01/12/2026): o perfil só destaca a trena na lista; não é mais condição para conectar.
        let prof = TrenaPerfis.doAnuncio(nome: rawName, servicos: uuids)
        if !scanAll && prof == nil { return }
        peripherals[p.identifier] = p
        let semNome = (rawName ?? "").trimmingCharacters(in: .whitespaces).isEmpty
        let curto = String(p.identifier.uuidString.prefix(5))
        let nome = semNome ? (prof != nil ? "Bosch (\(curto))" : tr("Sem nome ({0})", curto)) : (rawName ?? "")
        let dev = FoundDevice(id: p.identifier, name: nome, rssi: rssi.intValue, known: prof != nil, unnamed: semNome)
        // reconhecidas primeiro; dentro de cada grupo, a mais perto primeiro
        found = (found.filter { $0.id != dev.id } + [dev]).sorted { $0.known != $1.known ? $0.known : $0.rssi > $1.rssi }
    }

    func centralManager(_ c: CBCentralManager, didConnect p: CBPeripheral) {
        reconnectAttempts = 0
        setState(.CONNECTING, tr("Descobrindo serviços…"))
        addLog("Conectado; descobrindo serviços")
        p.discoverServices(nil)
    }

    func centralManager(_ c: CBCentralManager, didFailToConnect p: CBPeripheral, error: Error?) {
        addLog("Falha ao conectar: \(error?.localizedDescription ?? "?")")
        retry(p)
    }

    func centralManager(_ c: CBCentralManager, didDisconnectPeripheral p: CBPeripheral, error: Error?) {
        addLog("Desconectado\(error.map { " (\($0.localizedDescription))" } ?? "")")
        if current == nil || current?.identifier == p.identifier { fase = .NENHUMA }
        retry(p)
    }

    private func retry(_ p: CBPeripheral) {
        // só tenta de novo a trena atual (trocar de trena ou tocar em Conectar no meio não religa a antiga)
        guard !userDisconnected, current == nil || current?.identifier == p.identifier else { return }
        if reconnectAttempts < 5 {
            reconnectAttempts += 1
            setState(.CONNECTING, tr("Tentando de novo ({0}/5)…", reconnectAttempts))
            DispatchQueue.main.asyncAfter(deadline: .now() + 3) { [weak self] in
                guard let self = self, !self.userDisconnected, self.current == nil || self.current?.identifier == p.identifier, self.state != .CONNECTED else { return }
                self.connect(p.identifier, name: self.deviceName)
            }
        } else {
            setState(.ERROR, tr("Não conectou. Ligue a trena, ative o Bluetooth nela e chegue perto."))
        }
    }
}

extension BoschBLE: CBPeripheralDelegate {
    func peripheral(_ p: CBPeripheral, didDiscoverServices error: Error?) {
        guard error == nil, let services = p.services else { setState(.ERROR, tr("Falha ao ler serviços")); return }
        candidates = []
        todas = []
        servicesLeft = services.count
        if services.isEmpty { finishSetup(p); return }
        for s in services {
            addLog("SERVIÇO \(s.uuid.uuidString)")
            p.discoverCharacteristics(nil, for: s)
        }
    }

    func peripheral(_ p: CBPeripheral, didDiscoverCharacteristicsFor s: CBService, error: Error?) {
        let sid = s.uuid.uuidString
        for ch in s.characteristics ?? [] {
            var props: [String] = []
            if ch.properties.contains(.read) { props.append("ler") }
            if ch.properties.contains(.write) { props.append("escrever") }
            if ch.properties.contains(.writeWithoutResponse) { props.append("escrever-sem-resp") }
            if ch.properties.contains(.notify) { props.append("notificar") }
            if ch.properties.contains(.indicate) { props.append("indicar") }
            addLog("  char \(ch.uuid.uuidString) [\(props.joined(separator: ","))]")
            let avisa = ch.properties.contains(.notify) || ch.properties.contains(.indicate)
            let escreve = ch.properties.contains(.write) || ch.properties.contains(.writeWithoutResponse)
            todas.append((GattChar(servico: sid, uuid: ch.uuid.uuidString, avisa: avisa, escreve: escreve), ch))
        }
        servicesLeft -= 1
        if servicesLeft <= 0 { finishSetup(p) }
    }

    func peripheral(_ p: CBPeripheral, didUpdateNotificationStateFor ch: CBCharacteristic, error: Error?) {
        if let e = error {
            addLog("Falha ao ligar recebimento em \(ch.uuid.uuidString): \(e.localizedDescription)")
            return
        }
        notifyEnabled += 1
        addLog("Recebimento ligado em \(ch.uuid.uuidString)")
        if notifyEnabled == 1 && perfil?.interpretaMedida == true {
            filtro.conectou(TrenaFiltro.agoraMs())
            fase = .AGUARDANDO_MEDIDA
            setState(.CONNECTED, tr("Conectada. Meça com a trena."))
            sendAutosync(p)
            filtro.conectou(TrenaFiltro.agoraMs()) // a janela conta do último passo da preparação, como no Android
        }
    }

    func peripheral(_ p: CBPeripheral, didWriteValueFor ch: CBCharacteristic, error: Error?) {
        addLog(error == nil ? "Comando enviado em \(ch.uuid.uuidString)" : "Falha ao enviar comando em \(ch.uuid.uuidString)")
    }

    func peripheral(_ p: CBPeripheral, didUpdateValueFor ch: CBCharacteristic, error: Error?) {
        guard error == nil, let v = ch.value else { return }
        handleFrame(ch.uuid.uuidString, [UInt8](v))
    }
}
