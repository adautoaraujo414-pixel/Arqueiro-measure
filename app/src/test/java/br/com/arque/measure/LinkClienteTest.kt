package br.com.arque.measure

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/**
 * LINK-CLIENTE (07/12, Adauto: "ele baixa o app e já entra direto"): a página do link do cliente (docs/p.html) manda pro Google Play
 * com referrer "arqd=<código>". Na primeira abertura depois de instalar, o app lê o referrer e abre o projeto.
 * Antes não existia leitura do referrer (e a página não mandava o código pra loja): o app recém-instalado abria vazio.
 */
class LinkClienteTest {
    private val code = "z7VpNb-M2EP0rwZy5rSTbss1bGsPNYZOmTro-FHugJ"

    @Test fun referrerDecodificado() = assertEquals(code, AppViewModel.referrerCode("arqd=$code"))

    @Test fun referrerAindaCodificado() = assertEquals(code, AppViewModel.referrerCode("arqd%3D$code"))

    @Test fun referrerComOutrosCampos() = assertEquals(code, AppViewModel.referrerCode("utm_source=google-play&arqd=$code&utm_medium=organic"))

    @Test fun referrerSemCodigoNaoAbreNada() {
        assertNull(AppViewModel.referrerCode("utm_source=google-play&utm_medium=organic"))
        assertNull(AppViewModel.referrerCode(""))
        assertNull(AppViewModel.referrerCode(null))
        assertNull(AppViewModel.referrerCode("arqd=curto"))
    }

    /** o mesmo código também chega pelo link copiado (área de transferência) e pelo próprio link: as 3 entradas dão o mesmo projeto */
    @Test fun mesmoCodigoQueOLink() {
        assertEquals(AppViewModel.cutCodeOf(AppViewModel.CLIENT_URL + code), AppViewModel.referrerCode("arqd=$code"))
    }
}
