package br.com.arque.measure

import br.com.arque.measure.ble.BoschProtocol
import br.com.arque.measure.ble.GattChar
import br.com.arque.measure.ble.Leitura
import br.com.arque.measure.ble.PerfilBoschMt
import br.com.arque.measure.ble.PerfilDiagnostico
import br.com.arque.measure.ble.TrenaFase
import br.com.arque.measure.ble.TrenaLeitor
import br.com.arque.measure.ble.TrenaPerfis
import br.com.arque.measure.logic.Units
import br.com.arque.measure.model.LengthUnit
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Test
import java.nio.ByteBuffer
import java.nio.ByteOrder

/**
 * Trena multimarca (pedido do Adauto, 01/12/2026). Quadros montados aqui: provam o NOSSO código
 * (perfil escolhido, o que é assinado, o que vira medida). Não provam o que a trena real envia:
 * isso é PENDENTE DE TESTE REAL com o aparelho (engenharia/especificacoes/trena-multimarca.md).
 */
class TrenaPerfilTest {
    private fun hex(h: String) = h.split(" ").map { it.toInt(16).toByte() }.toByteArray()

    /** Quadro Bosch conhecido: C0 55 10 [status] .. .. .. [float32 LE metros] 00… */
    private fun bosch(metros: Float, status: Int = 0x06): ByteArray {
        val f = ByteBuffer.allocate(4).order(ByteOrder.LITTLE_ENDIAN).putFloat(metros).array()
        return byteArrayOf(0xC0.toByte(), 0x55, 0x10, status.toByte(), 0x08, 0x54, 0x05) + f + ByteArray(8) + byteArrayOf(0xEC.toByte())
    }

    private val MT = "02a6c0d0-0451-4000-b000-fb3210111989"
    private val MT1 = "02a6c0d1-0451-4000-b000-fb3210111989"
    private val glm = listOf(
        GattChar("00001800-0000-1000-8000-00805f9b34fb", "00002a00-0000-1000-8000-00805f9b34fb", avisa = false, escreve = false),
        GattChar(MT, MT1, avisa = true, escreve = true),
    )
    private val outraMarca = listOf(
        GattChar("00001801-0000-1000-8000-00805f9b34fb", "00002a05-0000-1000-8000-00805f9b34fb", avisa = true, escreve = false),
        GattChar("0000ffb0-0000-1000-8000-00805f9b34fb", "0000ffb2-0000-1000-8000-00805f9b34fb", avisa = true, escreve = true),
        GattChar("0000180f-0000-1000-8000-00805f9b34fb", "00002a19-0000-1000-8000-00805f9b34fb", avisa = true, escreve = false),
    )

    // ---- busca: o perfil só destaca; ninguém é barrado por marca ----

    @Test fun `anuncio Bosch e reconhecido pelo nome ou pelo servico como antes`() {
        assertSame(PerfilBoschMt, TrenaPerfis.doAnuncio("GLM 50-27 CG", emptyList()))
        assertSame(PerfilBoschMt, TrenaPerfis.doAnuncio("Bosch GLM50C x1234", emptyList()))
        assertSame(PerfilBoschMt, TrenaPerfis.doAnuncio(null, listOf("0000fde8-0000-1000-8000-00805f9b34fb")))
    }

    @Test fun `anuncio de outra marca ou sem nome nao tem perfil e mesmo assim pode conectar`() {
        assertNull(TrenaPerfis.doAnuncio("DISTO D2", emptyList()))
        assertNull(TrenaPerfis.doAnuncio(null, emptyList()))
        // conectar não depende do anúncio: os serviços decidem, e sem correspondência cai no diagnóstico (nunca erro)
        val (p, plano) = TrenaPerfis.doGatt(outraMarca)
        assertSame(PerfilDiagnostico, p)
        assertNotNull(plano)
    }

    // ---- conexão: GLM 50-27 CG igual a antes ----

    @Test fun `GLM assina a caracteristica Bosch e manda o mesmo comando de antes`() {
        val (p, plano) = TrenaPerfis.doGatt(glm)
        assertSame(PerfilBoschMt, p)
        assertEquals(listOf(MT1), plano.assinar.map { it.uuid })
        assertEquals(1, plano.comandos.size)
        assertEquals(MT1, plano.comandos[0].first.uuid)
        assertArrayEquals(byteArrayOf(0xC0.toByte(), 0x55, 0x02, 0x01, 0x00, 0x1A), plano.comandos[0].second)
    }

    @Test fun `sem perfil assina o que avisa menos os servicos genericos e nao escreve nada no aparelho`() {
        val (_, plano) = TrenaPerfis.doGatt(outraMarca)
        assertEquals(listOf("0000ffb2-0000-1000-8000-00805f9b34fb", "00002a19-0000-1000-8000-00805f9b34fb"), plano.assinar.map { it.uuid })
        assertTrue(plano.comandos.isEmpty())
    }

    @Test fun `aparelho sem nada que avise conecta em diagnostico com leitura nao compativel`() {
        val (p, plano) = TrenaPerfis.doGatt(listOf(glm[0]))
        assertSame(PerfilDiagnostico, p)
        assertTrue(plano.assinar.isEmpty())
        assertEquals(TrenaFase.LEITURA_NAO_COMPATIVEL, TrenaLeitor.faseAoConectar(p, 0))
    }

    // ---- estados ----

    @Test fun `conectar nao gera medida - so muda o estado da tela`() {
        assertEquals(TrenaFase.AGUARDANDO_MEDIDA, TrenaLeitor.faseAoConectar(PerfilBoschMt, 1))
        assertEquals(TrenaFase.LEITURA_NAO_COMPATIVEL, TrenaLeitor.faseAoConectar(PerfilDiagnostico, 2))
    }

    // ---- interpretador Bosch ----

    @Test fun `quadro valido vira medida em mm inteiro igual ao visor`() {
        val q = TrenaLeitor.processa(PerfilBoschMt, MT1, bosch(1.235f), TrenaFase.AGUARDANDO_MEDIDA)
        assertEquals(1235.0, q.mm!!, 0.0)
        assertEquals(TrenaFase.MEDIDA_RECEBIDA, q.fase)
        // 1,235 m na folha: 1235 mm ou 123,5 cm (formato do app)
        assertEquals("1235 mm", Units.format(q.mm!!, LengthUnit.MM))
        assertEquals("123,5 cm", Units.format(q.mm!!, LengthUnit.CM))
    }

    @Test fun `varias medidas batem com o visor`() {
        listOf(0.05f to 50.0, 0.5477f to 548.0, 2.345f to 2345.0, 12.0f to 12000.0, 49.999f to 49999.0).forEach { (m, mm) ->
            assertEquals(mm, TrenaLeitor.processa(PerfilBoschMt, MT1, bosch(m), TrenaFase.AGUARDANDO_MEDIDA).mm!!, 0.0)
        }
    }

    @Test fun `quadro real da comunidade continua lendo 518 mm`() {
        val q = TrenaLeitor.processa(PerfilBoschMt, MT1, hex("c0 55 10 06 08 54 05 6f 81 04 3f 00 00 00 00 00 00 00 00 ec"), TrenaFase.AGUARDANDO_MEDIDA)
        assertEquals(518.0, q.mm!!, 1.0)
        assertEquals(BoschProtocol.parseMm(hex("c0 55 10 06 08 54 05 6f 81 04 3f 00 00 00 00 00 00 00 00 ec")), q.mm)
    }

    @Test fun `leitura invalida resposta de comando e quadro curto nao viram medida e nao mudam o estado`() {
        val invalidos = listOf(
            bosch(1.235f, status = 0x02), // a trena avisou leitura inválida
            BoschProtocol.ENABLE_AUTOSYNC, // eco do comando
            hex("c0 55"), ByteArray(0),
            hex("00 55 10 06 08 54 05 6f 81 04 3f 00"), // não começa com C0
            bosch(Float.NaN), bosch(-3f), bosch(5000f), bosch(0.001f), // fora da faixa de uma trena
        )
        for (f in invalidos) {
            val q = TrenaLeitor.processa(PerfilBoschMt, MT1, f, TrenaFase.AGUARDANDO_MEDIDA)
            assertNull(BoschProtocol.toHex(f), q.mm)
            assertEquals(TrenaFase.AGUARDANDO_MEDIDA, q.fase)
        }
        // depois de uma medida boa, um quadro inválido não apaga o "Medida recebida"
        assertEquals(TrenaFase.MEDIDA_RECEBIDA, TrenaLeitor.processa(PerfilBoschMt, MT1, bosch(1f, 0x02), TrenaFase.MEDIDA_RECEBIDA).fase)
    }

    @Test fun `o perfil Bosch le igual ao parser de antes em qualquer quadro`() {
        val quadros = listOf(bosch(2.0f), bosch(2.0f, 0x02), hex("c0 55 06 00 00 00 20 40 00 00"), hex("c0 01 02"), BoschProtocol.ENABLE_AUTOSYNC)
        for (f in quadros) {
            val antes = BoschProtocol.parseMm(f)
            val agora = (PerfilBoschMt.interpreta(MT1, f) as? Leitura.Distancia)?.mm
            assertEquals(BoschProtocol.toHex(f), antes, agora)
        }
    }

    // ---- formato desconhecido: diagnóstico, nunca medida ----

    @Test fun `sem perfil nenhum quadro vira medida - nem um quadro Bosch perfeito`() {
        val quadros = listOf(
            bosch(1.235f), // mesmo um quadro que o perfil Bosch leria
            hex("31 2e 32 33 35 6d 0d 0a"), // texto "1.235m"
            ByteBuffer.allocate(4).order(ByteOrder.LITTLE_ENDIAN).putFloat(1.235f).array(), // float solto
            hex("d3 04 00 00"), // 1235 inteiro
        )
        for (f in quadros) {
            val q = TrenaLeitor.processa(PerfilDiagnostico, "0000ffb2-0000-1000-8000-00805f9b34fb", f, TrenaFase.LEITURA_NAO_COMPATIVEL)
            assertNull(BoschProtocol.toHex(f), q.mm)
            assertEquals(TrenaFase.LEITURA_NAO_COMPATIVEL, q.fase)
            assertTrue(q.linha.startsWith(BoschProtocol.toHex(f))) // os bytes aparecem no diagnóstico
            assertTrue(q.linha.contains("formato desconhecido"))
        }
    }

    // ---- folha de medição: só medida validada mexe na cota; ↶/↷ continuam ----

    private fun folha(valor: Double?) = br.com.arque.measure.logic.EditorState(
        br.com.arque.measure.model.Note(name = "n", pages = listOf(br.com.arque.measure.model.Sheet(objs = listOf(
            br.com.arque.measure.model.DimObj(id = "a", photoId = null, a = br.com.arque.measure.model.Pt(0f, 0f), b = br.com.arque.measure.model.Pt(10f, 0f), valueMm = valor, color = 0, width = 3f, locked = false),
        )))),
    ) {}

    /** O mesmo caminho do app: quadro → TrenaLeitor → (só se houver mm) leitura na cota selecionada. */
    private fun chega(st: br.com.arque.measure.logic.EditorState, perfil: br.com.arque.measure.ble.TrenaPerfil, quadro: ByteArray) {
        val q = TrenaLeitor.processa(perfil, MT1, quadro, TrenaFase.AGUARDANDO_MEDIDA)
        q.mm?.let { st.assignReading(br.com.arque.measure.model.Reading(mm = it, source = br.com.arque.measure.model.MeasureSource.BLUETOOTH, timeMs = 1L)) }
    }

    private fun valor(st: br.com.arque.measure.logic.EditorState) = (st.sheet.obj("a") as br.com.arque.measure.model.DimObj).valueMm

    @Test fun `dado desconhecido invalido ou de trena sem perfil preserva a cota existente`() {
        val st = folha(900.0)
        st.select("a")
        chega(st, PerfilDiagnostico, bosch(1.235f)) // trena sem perfil
        chega(st, PerfilBoschMt, bosch(1.235f, status = 0x02)) // leitura inválida
        chega(st, PerfilBoschMt, hex("c0 55")) // quadro cortado
        chega(st, PerfilBoschMt, bosch(5000f)) // fora da faixa
        assertEquals(900.0, valor(st)!!, 0.0)
        assertEquals(false, st.canUndo) // nada entrou no histórico: a folha não foi tocada
    }

    @Test fun `medida valida entra na cota selecionada e desfazer e refazer funcionam`() {
        val st = folha(900.0)
        st.select("a")
        chega(st, PerfilBoschMt, bosch(1.235f))
        assertEquals(1235.0, valor(st)!!, 0.0)
        st.undo()
        assertEquals(900.0, valor(st)!!, 0.0)
        st.redo()
        assertEquals(1235.0, valor(st)!!, 0.0)
    }

    @Test fun `escolher o perfil e calcular o estado ao conectar nao tocam na folha`() {
        val st = folha(900.0)
        st.select("a")
        val (p, _) = TrenaPerfis.doGatt(glm)
        TrenaLeitor.faseAoConectar(p, 1)
        TrenaPerfis.doGatt(outraMarca)
        assertEquals(900.0, valor(st)!!, 0.0)
        assertEquals(false, st.canUndo)
    }
}
