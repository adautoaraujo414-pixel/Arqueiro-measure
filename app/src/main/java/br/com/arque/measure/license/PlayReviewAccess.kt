package br.com.arque.measure.license

import java.security.MessageDigest
import java.util.Locale

/** Credencial de demonstração do Play Console. Só o hash do código aleatório vai no app. */
internal object PlayReviewAccess {
    private const val REVIEW_SHA256 = "e4d5f1962a4aa5a83c4e9a210633b555fb0dcd035091dfaef3faf76ae76d6096"
    private val codeFormat = Regex("[a-f0-9]{36}")
    private val hex = "0123456789abcdef"

    fun blocks(play: Boolean, licenseLocked: Boolean, reviewer: Boolean): Boolean =
        licenseLocked && !(play && reviewer)

    fun accepts(code: String): Boolean = matches(code, REVIEW_SHA256)

    // O argumento explícito permite validar o algoritmo com um código de teste sem expor a credencial.
    internal fun matches(code: String, expectedHash: String): Boolean {
        if (code.length > 64) return false
        val canonical = code.trim().lowercase(Locale.ROOT)
        if (!codeFormat.matches(canonical)) return false
        val digest = MessageDigest.getInstance("SHA-256").digest(canonical.toByteArray(Charsets.US_ASCII))
        val actual = buildString(digest.size * 2) {
            for (b in digest) {
                val n = b.toInt() and 0xff
                append(hex[n ushr 4])
                append(hex[n and 0xf])
            }
        }
        return MessageDigest.isEqual(actual.toByteArray(Charsets.US_ASCII), expectedHash.toByteArray(Charsets.US_ASCII))
    }
}
