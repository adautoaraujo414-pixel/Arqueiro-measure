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

    // ---- D3 (Adauto 01/12/2026): transmissão repetida ou antiga não é reaplicada ----

    @Test fun `quadro identico em menos de 1 s e descartado e a mesma medida tirada de novo entra`() {
        val f = br.com.arque.measure.ble.TrenaFiltro()
        f.conectou(0)
        val q = bosch(2.345f)
        assertTrue(f.aceita(q, 5_000))
        assertEquals(false, f.aceita(q, 5_300)) // reenvio
        assertEquals(false, f.aceita(q, 5_900)) // ainda dentro de 1 s do anterior igual
        assertTrue(f.aceita(q, 7_000)) // mediu de novo a mesma parede: entra
        assertTrue(f.aceita(bosch(2.346f), 7_100)) // medida diferente logo em seguida: entra
    }

    @Test fun `quadro que chega ate 1,5 s depois de conectar ou reconectar e descartado`() {
        val f = br.com.arque.measure.ble.TrenaFiltro()
        f.conectou(10_000)
        assertEquals(false, f.aceita(bosch(1.235f), 10_200)) // a trena reenviando a última medida
        assertEquals(false, f.aceita(bosch(1.235f), 11_499))
        assertTrue(f.aceita(bosch(1.235f), 12_600))
        // reconectou: a medida antiga não volta, mesmo sendo diferente da última aceita
        f.conectou(60_000)
        assertEquals(false, f.aceita(bosch(0.9f), 60_500))
        assertTrue(f.aceita(bosch(0.9f), 61_600))
    }

    @Test fun `na folha a duplicada e a antiga apos reconectar nao mexem na cota`() {
        val st = folha(null)
        st.select("a")
        val f = br.com.arque.measure.ble.TrenaFiltro()
        fun chegaEm(quadro: ByteArray, t: Long) {
            val q = TrenaLeitor.processa(PerfilBoschMt, MT1, quadro, TrenaFase.AGUARDANDO_MEDIDA)
            if (q.mm != null && f.aceita(quadro, t)) st.assignReading(br.com.arque.measure.model.Reading(mm = q.mm!!, source = br.com.arque.measure.model.MeasureSource.BLUETOOTH, timeMs = t))
        }
        f.conectou(0)
        chegaEm(bosch(0.777f), 400) // logo depois de conectar: não entra
        assertNull(valor(st))
        chegaEm(bosch(1.235f), 5_000)
        assertEquals(1235.0, valor(st)!!, 0.0)
        st.select("a")
        chegaEm(bosch(1.235f), 5_200) // duplicada
        f.conectou(9_000)
        chegaEm(bosch(3.0f), 9_300) // antiga, reenviada ao reconectar
        assertEquals(1235.0, valor(st)!!, 0.0)
        st.undo()
        assertNull(valor(st)) // só UMA entrada no desfazer: as descartadas não entraram
    }

    // ---- D1 (Adauto 01/12/2026): Bluetooth clássico · perfil Bosch serial NÃO homologado ----

    private val SER = br.com.arque.measure.ble.PerfilBoschSerial

    /** Resposta do protocolo serial (fonte: philipptrenz): [status][tamanho][uint32 LE em 0,05 mm][checksum]. */
    private fun serial(mm: Double, status: Int = 0): ByteArray {
        val u = Math.round(mm / 0.05)
        return byteArrayOf(status.toByte(), 0x04) + ByteBuffer.allocate(4).order(ByteOrder.LITTLE_ENDIAN).putInt(u.toInt()).array() + byteArrayOf(0x5A)
    }

    @Test fun `perfil serial e escolhido pelo nome e outra marca cai no diagnostico`() {
        assertSame(SER, TrenaPerfis.doSerial("Bosch GLM50C x1234"))
        assertSame(PerfilDiagnostico, TrenaPerfis.doSerial("DISTO D2"))
        assertSame(PerfilDiagnostico, TrenaPerfis.doSerial(null))
        assertArrayEquals(byteArrayOf(0xC0.toByte(), 0x40, 0x00, 0xEE.toByte()), SER.comandoMedirSerial)
        assertNull(PerfilBoschMt.comandoMedirSerial)
        assertNull(PerfilDiagnostico.comandoMedirSerial) // nada é escrito em aparelho sem perfil
        // o perfil serial não entra no BLE: a GLM 50-27 CG continua no perfil de antes
        assertSame(PerfilBoschMt, TrenaPerfis.doGatt(glm).first)
    }

    @Test fun `serial interpreta uint32 em passos de 0,05 mm`() {
        assertEquals(1235.0, (SER.interpreta("serial", serial(1235.0)) as Leitura.Distancia).mm, 0.0)
        assertEquals(50.0, (SER.interpreta("serial", serial(50.0)) as Leitura.Distancia).mm, 0.0)
        assertEquals(12000.0, (SER.interpreta("serial", serial(12000.0)) as Leitura.Distancia).mm, 0.0)
        // status diferente de ok, resposta curta e fora da faixa: sem medida
        for (st in listOf(1, 3, 4, 5, 8, 10)) assertSame(Leitura.SemMedida, SER.interpreta("serial", serial(1235.0, st)))
        assertSame(Leitura.SemMedida, SER.interpreta("serial", byteArrayOf(0x00, 0x00, 0x5A)))
        assertSame(Leitura.SemMedida, SER.interpreta("serial", serial(1.0)))
        assertSame(Leitura.SemMedida, SER.interpreta("serial", serial(400_000.0)))
    }

    @Test fun `modelo nao homologado mostra o valor lido e nunca aplica na folha`() {
        assertEquals(false, SER.homologado)
        val q = TrenaLeitor.processa(SER, "serial", serial(1235.0), TrenaFase.LEITURA_NAO_COMPATIVEL)
        assertNull(q.mm) // é isto que vai para a folha
        assertEquals(1235.0, q.lidoMm!!, 0.0) // é isto que aparece na tela para comparar com o visor
        assertEquals(TrenaFase.LEITURA_NAO_COMPATIVEL, q.fase)
        assertTrue(q.linha.contains("lido 1235 mm"))
        assertTrue(q.linha.contains("não homologado"))
        assertEquals(TrenaFase.LEITURA_NAO_COMPATIVEL, TrenaLeitor.faseAoConectar(SER, 1))
        val st = folha(900.0)
        st.select("a")
        chega(st, SER, serial(1235.0))
        assertEquals(900.0, valor(st)!!, 0.0)
        assertEquals(false, st.canUndo)
    }

    @Test fun `serial junta os blocos em quadros e nao trava com lixo`() {
        val m = br.com.arque.measure.ble.SerialMontador(SER)
        val a = serial(1235.0)
        val b = serial(2345.0)
        assertTrue(m.recebe(a.copyOfRange(0, 3)).isEmpty()) // chegou pela metade
        val r = m.recebe(a.copyOfRange(3, a.size) + b) // o resto + outro quadro colado
        assertEquals(2, r.size)
        assertArrayEquals(a, r[0])
        assertArrayEquals(b, r[1])
        // tamanho absurdo que nunca fecha: depois de 64 bytes solta tudo para o diagnóstico
        val lixo = br.com.arque.measure.ble.SerialMontador(SER)
        assertTrue(lixo.recebe(byteArrayOf(0x00, 0xFF.toByte()) + ByteArray(40)).isEmpty())
        assertEquals(1, lixo.recebe(ByteArray(40)).size)
        // sem perfil: cada bloco recebido é mostrado como chegou
        assertEquals(1, br.com.arque.measure.ble.SerialMontador(PerfilDiagnostico).recebe(byteArrayOf(1, 2, 3)).size)
    }

    @Test fun `enquanto esta conectando nada vira medida - so depois de conectou e da janela`() {
        val f = br.com.arque.measure.ble.TrenaFiltro()
        f.conectou(0)
        assertTrue(f.aceita(bosch(1f), 5_000))
        f.desconectou() // tocou em Conectar de novo / caiu: a preparação ainda não terminou
        assertEquals(false, f.aceita(bosch(2f), 50_000))
        assertEquals(false, f.aceita(bosch(2f), 90_000))
        f.conectou(100_000)
        assertEquals(false, f.aceita(bosch(2f), 100_900))
        assertTrue(f.aceita(bosch(2f), 101_600))
    }

    // ---- troca rápida de trena no Bluetooth clássico (auditoria do Code 1, 01/12/2026) ----

    @Test fun `troca rapida - a tentativa antiga deixa de valer e nao adota o socket`() {
        val t = br.com.arque.measure.ble.TrenaTentativas()
        val a = t.nova() // Conectar na trena A (ainda no connect)
        assertTrue(t.vale(a))
        val b = t.nova() // tocou na trena B antes da A terminar
        assertEquals(false, t.vale(a))
        assertTrue(t.vale(b))
        // a A termina de conectar depois: pede para ser adotada e é recusada, então fecha o socket dela
        val adA = br.com.arque.measure.ble.AdocaoSocket()
        assertEquals(false, adA.adota(t.vale(a)))
        assertTrue(adA.abandona())
        // a B é adotada e não é abandonada
        val adB = br.com.arque.measure.ble.AdocaoSocket()
        assertTrue(adB.adota(t.vale(b)))
        assertEquals(false, adB.abandona())
        // Desconectar abre outra geração: a B também deixa de valer (o leitor dela para)
        t.nova()
        assertEquals(false, t.vale(b))
    }

    @Test fun `adocao - quem chega primeiro decide e o socket nunca fica com dois donos nem sem dono`() {
        // a thread da conexão desistiu primeiro (a fila da thread principal foi limpa pelo Desconectar)
        val x = br.com.arque.measure.ble.AdocaoSocket()
        assertTrue(x.abandona())
        assertEquals(false, x.adota(true)) // a adoção atrasada não pega um socket já fechado
        assertTrue(x.abandona())
        // a thread principal adotou primeiro
        val y = br.com.arque.measure.ble.AdocaoSocket()
        assertTrue(y.adota(true))
        assertEquals(false, y.abandona())
        assertEquals(false, y.adota(true)) // não adota duas vezes
    }

    @Test fun `tentativas concorrentes - so a ultima vale`() {
        val t = br.com.arque.measure.ble.TrenaTentativas()
        val gs = java.util.Collections.synchronizedList(mutableListOf<Int>())
        val ths = (1..8).map { Thread { repeat(200) { gs += t.nova() } } }
        ths.forEach { it.start() }
        ths.forEach { it.join() }
        assertEquals(1600, gs.toSet().size) // nenhum número repetido
        assertEquals(1, gs.count { t.vale(it) })
    }
}
