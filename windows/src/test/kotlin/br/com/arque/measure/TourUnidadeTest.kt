package br.com.arque.measure

import br.com.arque.measure.desktop.DesktopApp
import br.com.arque.measure.i18n.AppLang
import br.com.arque.measure.i18n.I18n
import org.junit.Assert.assertEquals
import org.junit.Test

/** MEDIDAS-POLEGADAS (R2, Claude 6 06/12/2026): o tour automático troca o idioma pra inglês e volta, mas não é escolha da pessoa:
 *  não pode passar a unidade pra polegadas. A escolha da pessoa (pessoa = true, o padrão) continua avisando. */
class TourUnidadeTest {
    @Test fun tourTrocaIdiomaSemAvisarEscolhaDaPessoa() {
        val antes = I18n.aoEscolher
        val vistos = mutableListOf<String>()
        try {
            I18n.aoEscolher = { code, _ -> vistos.add(code) }
            I18n.set(DesktopApp.context, AppLang.EN, pessoa = false)
            I18n.set(DesktopApp.context, AppLang.PT, pessoa = false)
            assertEquals(emptyList<String>(), vistos)
            I18n.set(DesktopApp.context, AppLang.EN)
            assertEquals(listOf("en"), vistos)
            I18n.set(DesktopApp.context, AppLang.PT)
        } finally { I18n.aoEscolher = antes }
    }
}
