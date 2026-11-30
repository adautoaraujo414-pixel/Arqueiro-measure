package br.com.arque.measure

import br.com.arque.measure.license.PlayReviewAccess
import java.security.MessageDigest
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class PlayReviewAccessTest {
    @Test fun matchingCodeIsReusableAndMismatchesFail() {
        val code = "a1".repeat(18)
        val hash = MessageDigest.getInstance("SHA-256").digest(code.toByteArray())
            .joinToString("") { "%02x".format(it) }
        assertTrue(PlayReviewAccess.matches(code, hash))
        assertTrue(PlayReviewAccess.matches(" " + code.uppercase() + " ", hash))
        assertFalse(PlayReviewAccess.matches("b" + code.drop(1), hash))
        assertFalse(PlayReviewAccess.matches(code.take(35), hash))
        assertFalse(PlayReviewAccess.matches("", hash))
        assertFalse(PlayReviewAccess.accepts(code))
    }

    @Test fun reviewSessionNeverChangesTheSiteVariantOrRegularBillingGate() {
        assertTrue(PlayReviewAccess.blocks(play = true, licenseLocked = true, reviewer = false))
        assertFalse(PlayReviewAccess.blocks(play = true, licenseLocked = true, reviewer = true))
        assertFalse(PlayReviewAccess.blocks(play = true, licenseLocked = false, reviewer = false))
        assertTrue(PlayReviewAccess.blocks(play = false, licenseLocked = true, reviewer = true))
        assertFalse(PlayReviewAccess.blocks(play = false, licenseLocked = false, reviewer = false))
    }
}
