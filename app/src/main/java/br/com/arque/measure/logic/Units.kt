package br.com.arque.measure.logic

import br.com.arque.measure.model.DimObj
import br.com.arque.measure.model.LengthUnit
import java.math.RoundingMode
import java.text.DecimalFormat
import java.text.DecimalFormatSymbols
import java.util.Locale
import kotlin.math.abs
import kotlin.math.roundToLong

/** Conversões e formatação. Internamente tudo é milímetro. */
object Units {
    private val symbols = DecimalFormatSymbols(Locale.forLanguageTag("pt-BR"))

    const val PENDING_LABEL = "···"

    fun fromMm(mm: Double, u: LengthUnit): Double = when (u) {
        LengthUnit.MM -> mm
        LengthUnit.CM -> mm / 10.0
        LengthUnit.M -> mm / 1000.0
    }

    /**
     * Medida digitada à mão no teclado do app. Quem trabalha com marcenaria digita em mm
     * (ex.: 1950 ou 2750−4) mesmo com a tela em cm ou m: número grande demais pra unidade
     * da tela é lido como mm (1950 em m vira 1950 mm = 195,0 cm, e não 1950 metros).
     */
    fun typedToMm(v: Double, u: LengthUnit): Double = when (u) {
        LengthUnit.MM -> v
        LengthUnit.CM -> if (v >= 1000.0) v else v * 10.0
        LengthUnit.M -> when {
            v >= 100.0 -> v           // 1950 → 1950 mm
            v > 15.0 -> v * 10.0      // 60 → 60 cm
            else -> v * 1000.0        // 1,95 → 1,95 m
        }
    }

    fun toMm(v: Double, u: LengthUnit): Double = when (u) {
        LengthUnit.MM -> v
        LengthUnit.CM -> v * 10.0
        LengthUnit.M -> v * 1000.0
    }

    /** Número sem sufixo, no formato do app (vírgula decimal). */
    fun formatNumber(mm: Double, u: LengthUnit): String {
        val pattern = when (u) {
            // nunca esconde os milímetros (nem décimos): 245,8 mm continua 245,8
            LengthUnit.MM -> "0.#"
            LengthUnit.CM -> "0.0" // sempre 1 casa: 189,8 · 345,8 · 1000,9 (10 m), sem ponto de milhar
            LengthUnit.M -> "0.000" // 3 casas igual ao visor da trena (0,548 m · 1,540 m)
        }
        val df = DecimalFormat(pattern, symbols)
        df.roundingMode = RoundingMode.HALF_UP
        return df.format(fromMm(mm, u))
    }

    fun format(mm: Double, u: LengthUnit): String = formatNumber(mm, u) + " " + u.label

    /** Texto da cota. Vazio enquanto a cota aguarda medida (nada é mostrado na seta). */
    fun labelSeg(seg: br.com.arque.measure.model.Seg, u: LengthUnit): String =
        seg.valueMm?.let { format(it, u) } ?: PENDING_LABEL

    fun label(dim: DimObj, u: LengthUnit): String =
        dim.valueMm?.let { format(it, u) } ?: ""

    /**
     * Interpreta o que o usuário digitou. Aceita vírgula ou ponto e um sufixo opcional
     * (mm, cm, m) que prevalece sobre a unidade atual. Retorna milímetros, ou null se inválido.
     */
    fun parseToMm(text: String, current: LengthUnit): Double? {
        var t = text.trim().lowercase(Locale.ROOT)
        var unit = current
        when {
            t.endsWith("mm") -> { unit = LengthUnit.MM; t = t.removeSuffix("mm") }
            t.endsWith("cm") -> { unit = LengthUnit.CM; t = t.removeSuffix("cm") }
            t.endsWith("m") -> { unit = LengthUnit.M; t = t.removeSuffix("m") }
        }
        t = t.trim().replace(',', '.')
        val v = t.toDoubleOrNull() ?: return null
        if (!v.isFinite() || v <= 0.0) return null
        return toMm(v, unit)
    }
}

/**
 * UNIDADE (Adauto 25/11): unidade de medida da tela, escolhida nos Ajustes (mm ou cm). Vale no editor de móveis
 * (passada como ?un= na mesma ponte do ?lang=) e na nota nova do caderno.
 * Internamente tudo continua em mm: aqui só muda o que aparece e como o número digitado é lido.
 * Guardada em files/unidade.json (o mesmo arquivo nas 3 plataformas; entra no backup junto com a pasta files).
 */
object UnitPref {
    const val FILE = "unidade.json"

    /** Lê o arquivo dos Ajustes. Sem arquivo ou com conteúdo estranho = sem escolha (null). */
    fun parse(text: String?): LengthUnit? {
        val m = Regex("\"unidade\"\\s*:\\s*\"(mm|cm)\"").find(text ?: return null) ?: return null
        return if (m.groupValues[1] == "cm") LengthUnit.CM else LengthUnit.MM
    }

    fun json(u: LengthUnit): String = "{\"v\":1,\"unidade\":\"${if (u == LengthUnit.CM) "cm" else "mm"}\"}"

    /** MEDIDAS-POLEGADAS (Adauto 06/12/2026): terceira opção dos Ajustes, polegadas. Só tela: medidas continuam em mm e a nota do
     *  caderno continua gravando MM/CM/M (app antigo lê "unidade":"in" como sem escolha = mm, sem quebrar). Igual ao iOS. */
    fun isInches(text: String?): Boolean = text != null && Regex("\"unidade\"\\s*:\\s*\"in\"").containsMatchIn(text)
    const val JSON_INCHES = "{\"v\":1,\"unidade\":\"in\"}"
    /** MEDIDAS-POL-INGLES (Adauto 06/12/2026): polegadas na tela = escolheu polegadas nos Ajustes, OU nunca escolheu unidade (mm/cm) e o app
     *  está em inglês. Escolheu mm ou cm → vale a escolha, em qualquer idioma. Só tela: nada é gravado e as medidas continuam em mm. Igual ao iOS. */
    fun inchesEfetivo(salvo: Boolean, pref: LengthUnit?, lang: String): Boolean = salvo || (pref == null && lang == "en")
    fun editor(pref: LengthUnit?, inches: Boolean): String = if (inches) "in" else editor(pref)
    /** mm → polegada em 16 avos ("23 5/8\""). near = mais próximo (medida lida); senão pra baixo (peça). Igual ao editor (UN.inStr). */
    fun inches(mm: Double, near: Boolean = true): String {
        if (!mm.isFinite()) return ""
        val v = Math.abs(mm) / 25.4 * 16
        val n = (if (near) Math.round(v).toDouble() else Math.floor(v + 1e-6)).toInt()
        val w = n / 16; val r = n % 16
        var x = maxOf(r, 1); var y = 16
        while (y != 0) { val t = x % y; x = y; y = t }
        val t = if (r > 0) (if (w > 0) "$w " else "") + "${r / x}/${16 / x}" else "$w"
        return (if (mm < 0 && n > 0) "-" else "") + t + "\""
    }

    /** O que vai pro editor (?un=). Sem escolha = mm (o editor sempre mostrou mm). */
    fun editor(pref: LengthUnit?): String = if (pref == LengthUnit.CM) "cm" else "mm"

    /** Unidade da nota nova do caderno: a dos Ajustes; sem escolha = mm (padrão geral, decisão do Adauto 25/11: a nota nova
     *  deixa de nascer em cm). As notas antigas continuam com a unidade delas (guardada em cada nota). */
    fun newNote(pref: LengthUnit?): LengthUnit = pref ?: LengthUnit.MM

    /** mm → texto da tela, exato (só a vírgula anda): 695 → "69,5" em cm; 15 → "1,5"; 690 → "69". Em mm: "695". */
    fun show(mm: java.math.BigDecimal, u: LengthUnit): String {
        val v = if (u == LengthUnit.CM) mm.movePointLeft(1) else mm
        val s = v.stripTrailingZeros().let { if (it.scale() < 0) it.setScale(0) else it }.toPlainString()
        return s.replace('.', ',')
    }

    fun show(mm: Long, u: LengthUnit): String = show(java.math.BigDecimal.valueOf(mm), u)

    /** Texto digitado → mm, exato. Aceita vírgula ou ponto: "69,5" e "69.5" em cm = 695 mm. Null se não for número. */
    fun read(text: String, u: LengthUnit): java.math.BigDecimal? {
        val t = text.trim().replace(',', '.')
        if (!Regex("^-?(\\d+\\.?\\d*|\\.\\d+)$").matches(t)) return null
        val v = java.math.BigDecimal(t)
        return (if (u == LengthUnit.CM) v.movePointRight(1) else v).stripTrailingZeros().let { if (it.scale() < 0) it.setScale(0) else it }
    }
}
