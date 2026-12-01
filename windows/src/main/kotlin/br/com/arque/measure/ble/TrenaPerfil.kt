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

/** Registro dos perfis. A ordem é a prioridade. Perfil novo entra aqui. */
object TrenaPerfis {
    val lista: List<TrenaPerfil> = listOf(PerfilBoschMt)

    /** Perfil que reconhece o anúncio, ou null (aparelho sem perfil: aparece em "Mostrar todos"). */
    fun doAnuncio(nome: String?, servicos: List<String>): TrenaPerfil? =
        lista.firstOrNull { it.reconheceAnuncio(nome, servicos) }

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

/** Resultado de um quadro: a linha do diagnóstico, a medida em mm (ou null) e a fase que a tela passa a mostrar. */
class QuadroLido(val linha: String, val mm: Double?, val fase: TrenaFase)

/**
 * Do quadro recebido até a decisão "vira medida ou não". Puro, para testar sem aparelho.
 * Regra: só [Leitura.Distancia] de perfil que interpreta medida gera mm. Todo o resto preserva a cota.
 */
object TrenaLeitor {
    fun processa(perfil: TrenaPerfil, charUuid: String, quadro: ByteArray, faseAtual: TrenaFase): QuadroLido {
        val hex = BoschProtocol.toHex(quadro)
        val l = if (perfil.interpretaMedida) perfil.interpreta(charUuid, quadro) else Leitura.Desconhecido
        return when (l) {
            is Leitura.Distancia -> QuadroLido("$hex  → ${l.mm.toLong()} mm", l.mm, TrenaFase.MEDIDA_RECEBIDA)
            Leitura.SemMedida -> QuadroLido("$hex  (sem medida)", null, faseAtual)
            Leitura.Desconhecido -> QuadroLido("$hex  (formato desconhecido · ${charUuid.take(8)})", null, TrenaFase.LEITURA_NAO_COMPATIVEL)
        }
    }

    /** Fase logo depois de conectar e ligar o recebimento. */
    fun faseAoConectar(perfil: TrenaPerfil, recebimentosLigados: Int): TrenaFase =
        if (perfil.interpretaMedida && recebimentosLigados > 0) TrenaFase.AGUARDANDO_MEDIDA else TrenaFase.LEITURA_NAO_COMPATIVEL
}
