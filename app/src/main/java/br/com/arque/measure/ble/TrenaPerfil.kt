package br.com.arque.measure.ble

/**
 * Trena multimarca (pedido do Adauto, 01/12/2026): a BUSCA e a CONEXÃO não sabem de marca.
 * Quem entende a medida é o PERFIL. Trena nova = um perfil novo + uma linha em [TrenaPerfis.lista];
 * a conexão ([BoschBle]) não muda.
 *
 * Código puro (sem Android): é o mesmo arquivo no app e no Windows, e o mesmo desenho em Swift no iOS.
 * Especificação: engenharia/especificacoes/trena-multimarca.md
 */

/** Uma característica GATT que o aparelho expõe (UUIDs em texto, como o sistema entrega). */
data class GattChar(
    val servico: String,
    val uuid: String,
    /** Aceita notificação ou indicação. */
    val avisa: Boolean,
    /** Aceita escrita (com ou sem resposta). */
    val escreve: Boolean,
)

/** O que o perfil pede à conexão depois de ver os serviços: o que assinar e o que escrever, nessa ordem. */
class PlanoGatt(val assinar: List<GattChar>, val comandos: List<Pair<GattChar, ByteArray>>)

/** Resultado de interpretar um quadro recebido. Só [Distancia] pode virar medida na folha. */
sealed class Leitura {
    /** Distância já validada (tipo, quadro e faixa), em metros como a trena mandou. */
    data class Distancia(val metros: Float) : Leitura() {
        /** Milímetro inteiro, igual ao visor (1,235 m → 1235 mm). */
        val mm: Double get() = BoschProtocol.metersToMm(metros)
    }

    /** Quadro que o perfil conhece mas não é distância válida (resposta de comando, leitura inválida, outro tipo). */
    object SemMedida : Leitura()

    /** Formato que nenhum perfil validado conhece: só diagnóstico, nunca vai para a folha. */
    object Desconhecido : Leitura()
}

interface TrenaPerfil {
    val id: String

    /** Nome para a tela e o diagnóstico. */
    val nome: String

    /** true = este perfil tem formato de leitura conhecido e pode entregar medida. */
    val interpretaMedida: Boolean

    /**
     * true = modelo homologado: a medida foi comparada com o visor e pode ir para a folha.
     * false = o app mostra o valor lido no diagnóstico e na tela, mas NÃO aplica (decisão do Adauto, 01/12/2026:
     * "só marque um modelo como compatível depois de comparar a medida do visor com a medida recebida na folha").
     */
    val homologado: Boolean get() = interpretaMedida

    /** Bluetooth clássico (serial): comando que pede uma medida à trena, se o perfil tiver. Só é enviado pelo botão de teste. */
    val comandoMedirSerial: ByteArray? get() = null

    /**
     * Bluetooth clássico (serial): quantos bytes do começo de [buf] formam um quadro inteiro.
     * 0 = ainda falta chegar. Padrão: cada bloco recebido é um quadro.
     */
    fun tamanhoQuadroSerial(buf: ByteArray): Int = buf.size

    /** Texto a mais para a linha do diagnóstico (ex.: os bytes lidos como texto). Só para mostrar; nunca vira medida. */
    fun descreve(quadro: ByteArray): String? = null

    /** A trena parece ser deste perfil pelo anúncio (nome e serviços)? Serve só para destacar na lista. */
    fun reconheceAnuncio(nome: String?, servicos: List<String>): Boolean

    /** Com os serviços do aparelho, o que assinar/escrever. null = este perfil não serve para este aparelho. */
    fun plano(chars: List<GattChar>): PlanoGatt?

    fun interpreta(charUuid: String, quadro: ByteArray): Leitura
}

/**
 * Perfil Bosch "MT" (o que o app já usava): GLM 50-27 CG. Comportamento idêntico ao de antes da
 * separação: mesmas características candidatas, mesma ordem (assinar tudo, depois o comando em
 * cada uma que aceita escrita) e o mesmo [BoschProtocol.parseMeasurementMeters].
 */
object PerfilBoschMt : TrenaPerfil {
    override val id = "bosch-mt"
    override val nome = "Bosch"
    override val interpretaMedida = true

    override fun reconheceAnuncio(nome: String?, servicos: List<String>): Boolean =
        servicos.any { BoschProtocol.isBoschService(it) } || (nome != null && BoschProtocol.NAME_REGEX.containsMatchIn(nome))

    override fun plano(chars: List<GattChar>): PlanoGatt? {
        val cands = chars.filter { BoschProtocol.isBoschService(it.servico) || BoschProtocol.isBoschCharacteristic(it.uuid) }
        if (cands.isEmpty()) return null
        return PlanoGatt(
            assinar = cands.filter { it.avisa },
            comandos = cands.filter { it.escreve }.map { it to BoschProtocol.ENABLE_AUTOSYNC },
        )
    }

    override fun interpreta(charUuid: String, quadro: ByteArray): Leitura {
        val m = BoschProtocol.parseMeasurementMeters(quadro)
        return if (m != null) Leitura.Distancia(m) else Leitura.SemMedida
    }
}

/**
 * Bosch por Bluetooth CLÁSSICO (serial RFCOMM) — NÃO HOMOLOGADO.
 * Fonte: philipptrenz/BOSCH-GLM-rangefinder ("GLM 100C ou GLM 50C"), ver engenharia/REFERENCIAS.md:
 *  - pedir medida: C0 40 00 EE;
 *  - resposta: [status][tamanho][dados…][checksum]; status 0 = ok;
 *  - distância = uint32 little-endian nos bytes 2–5, em passos de 0,05 mm.
 * A fonte não confere o checksum e o app também não (o cálculo não está documentado).
 * Enquanto [homologado] for false, o valor aparece na tela e no diagnóstico e não vai para a folha.
 */
object PerfilBoschSerial : TrenaPerfil {
    override val id = "bosch-serial"
    override val nome = "Bosch (Bluetooth clássico)"
    override val interpretaMedida = true
    override val homologado = false
    override val comandoMedirSerial: ByteArray = byteArrayOf(0xC0.toByte(), 0x40, 0x00, 0xEE.toByte())

    /** Perfil de Bluetooth clássico: não participa do anúncio nem do GATT do BLE. */
    override fun reconheceAnuncio(nome: String?, servicos: List<String>) = false
    override fun plano(chars: List<GattChar>): PlanoGatt? = null

    fun reconheceNome(nome: String?): Boolean = nome != null && BoschProtocol.NAME_REGEX.containsMatchIn(nome)

    override fun tamanhoQuadroSerial(buf: ByteArray): Int {
        if (buf.size < 2) return 0
        val total = (buf[1].toInt() and 0xFF) + 3 // status + tamanho + dados + checksum
        return if (buf.size >= total) total else 0
    }

    override fun interpreta(charUuid: String, quadro: ByteArray): Leitura {
        if (quadro.size < 7) return Leitura.SemMedida // status, tamanho, 4 de distância, checksum
        if (quadro[0].toInt() != 0) return Leitura.SemMedida // 1 timeout · 3 checksum · 4 comando desconhecido · 8 hardware · 10 não pronta
        if ((quadro[1].toInt() and 0xFF) < 4) return Leitura.SemMedida
        var u = 0L
        for (i in 0..3) u = u or ((quadro[2 + i].toLong() and 0xFF) shl (8 * i))
        val metros = (u * 0.05 / 1000.0).toFloat()
        return if (metros.isFinite() && metros in BoschProtocol.MIN_METERS..BoschProtocol.MAX_METERS) Leitura.Distancia(metros) else Leitura.SemMedida
    }
}

/**
 * Sem perfil conhecido: conecta mesmo assim, liga o recebimento em tudo que o aparelho avisa e
 * mostra os bytes no diagnóstico. NÃO escreve nada no aparelho e NUNCA entrega medida:
 * não existe "adivinhar" número em quadro de formato desconhecido.
 */
object PerfilDiagnostico : TrenaPerfil {
    override val id = "diagnostico"
    override val nome = "Sem perfil"
    override val interpretaMedida = false

    /** Serviços genéricos do Bluetooth (acesso/atributos): não têm medida, não vale assinar. */
    private val GENERICOS = setOf("00001800-0000-1000-8000-00805f9b34fb", "00001801-0000-1000-8000-00805f9b34fb", "1800", "1801")

    override fun reconheceAnuncio(nome: String?, servicos: List<String>) = false

    override fun plano(chars: List<GattChar>): PlanoGatt =
        PlanoGatt(assinar = chars.filter { it.avisa && it.servico.lowercase() !in GENERICOS }, comandos = emptyList())

    override fun interpreta(charUuid: String, quadro: ByteArray): Leitura = Leitura.Desconhecido
}

/**
 * Bluetooth clássico sem perfil conhecido: muitas trenas simples mandam a medida como TEXTO pelo serial
 * (ex.: "1.235m" e fim de linha). Este perfil é SÓ DIAGNÓSTICO: separa por linha, mostra os bytes e o texto,
 * e NUNCA entrega medida (o formato e a unidade de cada marca não são conhecidos; só o aparelho confirma).
 * Não escreve nada no aparelho.
 */
object PerfilSerialTexto : TrenaPerfil {
    override val id = "serial-texto"
    override val nome = "Serial (texto)"
    override val interpretaMedida = false

    override fun reconheceAnuncio(nome: String?, servicos: List<String>) = false
    override fun plano(chars: List<GattChar>): PlanoGatt? = null
    override fun interpreta(charUuid: String, quadro: ByteArray): Leitura = Leitura.Desconhecido

    private fun fimDeLinha(b: Byte) = b == '\n'.code.toByte() || b == '\r'.code.toByte()

    /**
     * Com fim de linha no que chegou: um quadro por linha (o fim de linha vai junto). Sem fim de linha: mostra o que
     * chegou na hora. Nunca segura bytes esperando: no diagnóstico é melhor uma linha partida em duas do que nada na tela.
     */
    override fun tamanhoQuadroSerial(buf: ByteArray): Int {
        var i = buf.indexOfFirst(::fimDeLinha)
        if (i < 0) return buf.size
        while (i + 1 < buf.size && fimDeLinha(buf[i + 1])) i++
        return i + 1
    }

    /** O quadro como texto, se for todo de caracteres visíveis (ASCII). Senão null (binário: ficam só os bytes). */
    fun texto(quadro: ByteArray): String? {
        val t = quadro.filterNot(::fimDeLinha)
        if (t.isEmpty() || t.any { it < 0x20 || it > 0x7E }) return null
        return String(t.toByteArray(), Charsets.US_ASCII)
    }

    override fun descreve(quadro: ByteArray): String? = texto(quadro)?.let { "texto \"$it\"" }
}

/** Registro dos perfis. A ordem é a prioridade. Perfil novo entra aqui. */
object TrenaPerfis {
    val lista: List<TrenaPerfil> = listOf(PerfilBoschMt)

    /** Perfil que reconhece o anúncio, ou null (aparelho sem perfil: aparece em "Mostrar todos"). */
    fun doAnuncio(nome: String?, servicos: List<String>): TrenaPerfil? =
        lista.firstOrNull { it.reconheceAnuncio(nome, servicos) }

    /** Perfil para conexão por Bluetooth clássico (serial). Sem correspondência, diagnóstico. */
    fun doSerial(nome: String?): TrenaPerfil = if (PerfilBoschSerial.reconheceNome(nome)) PerfilBoschSerial else PerfilSerialTexto

    /** Perfil para os serviços do aparelho conectado. Nunca falha: sem correspondência, cai no diagnóstico. */
    fun doGatt(chars: List<GattChar>): Pair<TrenaPerfil, PlanoGatt> {
        for (p in lista) p.plano(chars)?.let { return p to it }
        return PerfilDiagnostico to PerfilDiagnostico.plano(chars)
    }
}

/** O que a tela mostra depois de conectar. */
enum class TrenaFase {
    /** Não conectada. */
    NENHUMA,

    /** "Conectada · aguardando medida" */
    AGUARDANDO_MEDIDA,

    /** "Medida recebida" */
    MEDIDA_RECEBIDA,

    /** "Conectada · leitura ainda não compatível" (sem perfil, ou o aparelho não avisa nada). */
    LEITURA_NAO_COMPATIVEL,
}

/** O que a tela "Ferramentas Bluetooth" mostra da trena conectada: o estado e o último valor (aplicado ou só lido). */
data class TrenaTela(val fase: TrenaFase = TrenaFase.NENHUMA, val mm: Double? = null)

/** Resultado de um quadro: a linha do diagnóstico, a medida em mm (ou null) e a fase que a tela passa a mostrar. */
class QuadroLido(
    val linha: String,
    val mm: Double?,
    val fase: TrenaFase,
    /** Valor interpretado por perfil NÃO homologado: só para mostrar; nunca vai para a folha. */
    val lidoMm: Double? = null,
)

/**
 * Do quadro recebido até a decisão "vira medida ou não". Puro, para testar sem aparelho.
 * Regra: só [Leitura.Distancia] de perfil que interpreta medida gera mm. Todo o resto preserva a cota.
 */
object TrenaLeitor {
    fun processa(perfil: TrenaPerfil, charUuid: String, quadro: ByteArray, faseAtual: TrenaFase): QuadroLido {
        val hex = BoschProtocol.toHex(quadro)
        val l = if (perfil.interpretaMedida) perfil.interpreta(charUuid, quadro) else Leitura.Desconhecido
        return when (l) {
            is Leitura.Distancia ->
                if (perfil.homologado) QuadroLido("$hex  → ${l.mm.toLong()} mm", l.mm, TrenaFase.MEDIDA_RECEBIDA)
                else QuadroLido("$hex  → lido ${l.mm.toLong()} mm (modelo não homologado: não vai para a folha)", null, TrenaFase.LEITURA_NAO_COMPATIVEL, lidoMm = l.mm)
            Leitura.SemMedida -> QuadroLido("$hex  (sem medida)", null, faseAtual)
            Leitura.Desconhecido -> QuadroLido(
                "$hex  (formato desconhecido · ${charUuid.take(8)}" + (perfil.descreve(quadro)?.let { " · $it" } ?: "") + ")",
                null, TrenaFase.LEITURA_NAO_COMPATIVEL,
            )
        }
    }

    /**
     * A tela depois de um quadro. Quadro descartado pelo filtro (repetido ou logo depois de conectar) não muda nada;
     * fora de "conectada" também não. É a única regra de transição depois de conectar.
     */
    fun telaDepois(atual: TrenaTela, conectada: Boolean, q: QuadroLido, descartada: Boolean): TrenaTela =
        if (!conectada || descartada) atual else TrenaTela(q.fase, q.mm ?: q.lidoMm ?: atual.mm)

    /** Fase logo depois de conectar e ligar o recebimento. */
    fun faseAoConectar(perfil: TrenaPerfil, recebimentosLigados: Int): TrenaFase =
        if (perfil.interpretaMedida && perfil.homologado && recebimentosLigados > 0) TrenaFase.AGUARDANDO_MEDIDA else TrenaFase.LEITURA_NAO_COMPATIVEL
}

/**
 * Não reaplicar transmissão repetida ou antiga (regra aceita pelo Adauto em 01/12/2026):
 *  (a) quadro idêntico byte a byte recebido menos de 1 s depois do anterior igual → descartado;
 *  (b) qualquer quadro que chegue até 1,5 s depois de conectar ou reconectar → descartado
 *      (é a trena reenviando a última medida; ninguém mediu de novo).
 * A mesma medida tirada de novo (depois de 1 s) entra normalmente: duas paredes iguais são duas medidas.
 */
class TrenaFiltro(private val janelaIgualMs: Long = 1000L, private val janelaConexaoMs: Long = 1500L) {
    private var conectouMs = Long.MIN_VALUE / 2
    private var ultimo: ByteArray? = null
    private var ultimoMs = 0L

    private var fechado = false

    /** Marca o instante de referência (em relógio monotônico) a cada passo da preparação da conexão. */
    @Synchronized fun conectou(agoraMs: Long) {
        fechado = false
        conectouMs = agoraMs
        ultimo = null
    }

    /** Começou a conectar (ou desconectou): nada vira medida até o próximo [conectou]. */
    @Synchronized fun desconectou() {
        fechado = true
        ultimo = null
    }

    /** true = pode virar medida. */
    @Synchronized fun aceita(quadro: ByteArray, agoraMs: Long): Boolean {
        if (fechado || agoraMs - conectouMs < janelaConexaoMs) return false
        val igual = ultimo?.contentEquals(quadro) == true && agoraMs - ultimoMs < janelaIgualMs
        ultimo = quadro.copyOf()
        ultimoMs = agoraMs
        return !igual
    }
}

/** Bluetooth clássico: junta os blocos que chegam do serial em quadros, pelo tamanho que o perfil informa. */
class SerialMontador(private val perfil: TrenaPerfil) {
    private var buf = ByteArray(0)

    /** Bytes guardados esperando o resto do quadro (nunca passa de [MAX]). */
    val pendentes: Int get() = buf.size

    fun recebe(bloco: ByteArray): List<ByteArray> {
        buf += bloco
        val out = mutableListOf<ByteArray>()
        while (buf.isNotEmpty()) {
            val n = perfil.tamanhoQuadroSerial(buf)
            if (n <= 0) {
                // lixo que nunca fecha quadro não pode travar a leitura: solta tudo como um bloco só (vai para o diagnóstico)
                if (buf.size > MAX) { out += buf; buf = ByteArray(0) }
                break
            }
            out += buf.copyOfRange(0, n)
            buf = buf.copyOfRange(n, buf.size)
        }
        return out
    }

    companion object { const val MAX = 64 }
}

/**
 * Tentativas de conexão (Bluetooth clássico): cada Conectar, troca de trena ou Desconectar abre uma geração nova.
 * A thread de uma tentativa antiga confere [vale] e sai sem tocar em nada. Os perfis são `object`, então comparar o
 * perfil não separa duas tentativas (auditoria do Code 1, 01/12/2026 · HISTORICO_ERROS: TRENA-CLASSICO-TENTATIVA).
 */
class TrenaTentativas {
    private val n = java.util.concurrent.atomic.AtomicInteger(0)

    /** Abre uma geração nova (invalida todas as anteriores) e devolve o número dela. */
    fun nova(): Int = n.incrementAndGet()

    fun vale(g: Int): Boolean = g == n.get()
}

/**
 * Quem fica com o socket que acabou de conectar: a thread principal adota (se a tentativa ainda vale) ou a thread
 * da conexão desiste (demorou, ou a fila da thread principal foi limpa). Só o primeiro decide; o outro obedece.
 */
class AdocaoSocket {
    private val estado = java.util.concurrent.atomic.AtomicInteger(0) // 0 esperando · 1 adotado · 2 abandonado

    /** Thread principal: true = pode guardar o socket como o atual. */
    fun adota(aindaVale: Boolean): Boolean = aindaVale && estado.compareAndSet(0, 1)

    /** Thread da conexão, depois de esperar: true = ninguém adotou, feche o socket e saia. */
    fun abandona(): Boolean = estado.compareAndSet(0, 2) || estado.get() != 1
}
