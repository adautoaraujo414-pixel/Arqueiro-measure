package br.com.arque.measure

import br.com.arque.measure.ble.BoschProtocol
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import java.nio.ByteBuffer
import java.nio.ByteOrder

/**
 * Estes testes verificam o NOSSO código de extração (float32 little-endian dentro de um quadro 0xC0),
 * com quadros sintéticos montados aqui. Eles NÃO provam que a trena real envia esse formato:
 * isso só se confirma com uma trena Bosch física (ver RELATORIO.md).
 */
class BoschProtocolTest {
    private fun frame(meters: Float, headerLen: Int = 3, pad: Int = 2): ByteArray {
        val payload = ByteBuffer.allocate(4 + pad).order(ByteOrder.LITTLE_ENDIAN).putFloat(meters).array()
        return byteArrayOf(0xC0.toByte(), 0x55, payload.size.toByte()).copyOf(headerLen) + payload
    }

    @Test fun `extrai metros e converte para mm inteiros`() {
        assertEquals(2345.0, BoschProtocol.parseMm(frame(2.345f))!!, 0.0)
        assertEquals(50.0, BoschProtocol.parseMm(frame(0.05f))!!, 0.0)
        assertEquals(12000.0, BoschProtocol.parseMm(frame(12.0f))!!, 0.0)
    }

    @Test fun `ignora o comando de autosync e quadros curtos`() {
        assertNull(BoschProtocol.parseMm(BoschProtocol.ENABLE_AUTOSYNC))
        assertNull(BoschProtocol.parseMm(byteArrayOf(0xC0.toByte(), 0x55)))
        assertNull(BoschProtocol.parseMm(ByteArray(0)))
    }

    @Test fun `ignora quadro que nao comeca com C0`() {
        val f = frame(2.0f)
        f[0] = 0x00
        assertNull(BoschProtocol.parseMm(f))
    }

    @Test fun `rejeita valores impossiveis`() {
        assertNull(BoschProtocol.parseMm(frame(Float.NaN)))
        assertNull(BoschProtocol.parseMm(frame(-3.0f)))
        assertNull(BoschProtocol.parseMm(frame(5000.0f)))
    }

    @Test fun `comando de autosync e hex`() {
        assertArrayEquals(byteArrayOf(0xC0.toByte(), 0x55, 0x02, 0x01, 0x00, 0x1A), BoschProtocol.ENABLE_AUTOSYNC)
        assertEquals("C0 55 02 01 00 1A", BoschProtocol.toHex(BoschProtocol.ENABLE_AUTOSYNC))
    }

    private fun hex(h: String) = h.split(" ").map { it.toInt(16).toByte() }.toByteArray()

    @Test fun `quadro real da comunidade C0 55 10 06 le o float no byte 7`() {
        val f = hex("c0 55 10 06 08 54 05 6f 81 04 3f 00 00 00 00 00 00 00 00 ec")
        assertEquals(518.0, BoschProtocol.parseMm(f)!!, 1.0)
    }

    @Test fun `leitura invalida byte 3 igual a 02 nao gera medida`() {
        val f = hex("c0 55 10 02 08 54 05 6f 81 04 3f 00 00 00 00 00 00 00 00 ec")
        assertNull(BoschProtocol.parseMm(f))
    }

    @Test fun `reconhece os UUIDs Bosch conhecidos`() {
        assertEquals(true, BoschProtocol.isBoschService("0000FDE8-0000-1000-8000-00805F9B34FB"))
        assertEquals(true, BoschProtocol.isBoschService("02a6c0d0-0451-4000-b000-fb3210111989"))
        assertEquals(true, BoschProtocol.isBoschCharacteristic("02a6c0d2-0451-4000-b000-fb3210111989"))
        assertEquals(false, BoschProtocol.isBoschService("0000180a-0000-1000-8000-00805f9b34fb"))
    }

    // ---- TRENA-GLM50C (Adauto 07/12/2026): GLM 50 C e PLR C, e medida com qualquer referência da trena ----

    @Test fun `GLM 50 C - servico e caracteristica serial pipe sao Bosch e os antigos continuam`() {
        assertEquals(true, BoschProtocol.isBoschService("00005301-0000-0041-5253-534F46540000"))
        assertEquals(true, BoschProtocol.isBoschCharacteristic("00004301-0000-0041-5253-534f46540000"))
        // os de antes continuam reconhecidos (desenvolvimento evolutivo)
        assertEquals(true, BoschProtocol.isBoschService("00005301-0000-0041-4c50-574953450000"))
        assertEquals(true, BoschProtocol.isBoschCharacteristic("00005302-0000-0041-4c50-574953450000"))
        assertEquals(true, BoschProtocol.isBoschService("0000fde8-0000-1000-8000-00805f9b34fb"))
    }

    @Test fun `GLM 50 C - quadros reais da captura emlama glm-mcp`() {
        // distância simples (byte 3 = 06): 2,2711 m e 2,23395 m no visor
        assertEquals(2271.0, BoschProtocol.parseMm(hex("c0 55 10 06 08 ba 01 b4 59 11 40 00 00 00 00 00 00 00 00 12"))!!, 0.0)
        assertEquals(2234.0, BoschProtocol.parseMm(hex("c0 55 10 06 08 bb 01 09 f9 0e 40 00 00 00 00 00 00 00 00 30"))!!, 0.0)
        // laser liga/desliga, mudança de modo, contínua, parede, e a resposta ao autosync: nenhum vira medida
        listOf(
            "c0 55 10 02 09 ba 01 00 00 00 00 00 00 00 00 00 00 00 00 68",
            "c0 55 10 f2 08 b9 01 00 00 80 3f 00 00 00 00 00 00 00 00 6a",
            "c0 55 10 0a 08 bc 01 b7 d1 e8 3f 4a 0c 82 3f b7 d1 e8 3f 8a",
            "c0 55 10 3a 09 b9 01 00 00 00 00 73 46 08 40 00 00 00 00 f8",
            "c0 55 10 3e 09 b9 01 1b b0 97 40 0f 7a 0e 40 0f 7a 0e 40 c0",
            "00 10 02 09 b8 01 00 00 00 00 00 00 00 00 00 00 00 00 ce",
        ).forEach { assertNull(it, BoschProtocol.parseMm(hex(it))) }
    }

    @Test fun `distancia simples entra com qualquer referencia - frente tripe traseira pino`() {
        val base = "55 10 %s 08 54 05 6f 81 04 3f 00 00 00 00 00 00 00 00 ec"
        for (b3 in listOf("04", "05", "06", "07")) {
            assertEquals(b3, 518.0, BoschProtocol.parseMm(hex("c0 " + base.format(b3)))!!, 1.0)
        }
        // outros modos continuam fora: 00..03 (sem ação), 08..0b (contínua), 0c..13 (área), 3c..3f (parede), f2, fe (erro)
        for (b3 in listOf("00", "01", "02", "03", "08", "0b", "0e", "12", "3e", "f2", "fc", "fe", "ff")) {
            assertNull(b3, BoschProtocol.parseMm(hex("c0 " + base.format(b3))))
        }
    }
}
