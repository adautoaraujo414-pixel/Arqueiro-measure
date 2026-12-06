import Foundation

/// Conversões e formatação. Internamente tudo é milímetro (igual ao Android).
enum Units {
    static let PENDING_LABEL = "···"

    static func fromMm(_ mm: Double, _ u: LengthUnit) -> Double {
        switch u { case .MM: return mm; case .CM: return mm / 10; case .M: return mm / 1000 }
    }

    /// Medida digitada à mão: número grande demais pra unidade da tela é lido como mm
    /// (1950 em m vira 1950 mm = 195,0 cm, e não 1950 metros). Igual ao Android.
    static func typedToMm(_ v: Double, _ u: LengthUnit) -> Double {
        switch u {
        case .MM: return v
        case .CM: return v >= 1000 ? v : v * 10
        case .M: return v >= 100 ? v : (v > 15 ? v * 10 : v * 1000)
        }
    }

    static func toMm(_ v: Double, _ u: LengthUnit) -> Double {
        switch u { case .MM: return v; case .CM: return v * 10; case .M: return v * 1000 }
    }

    private static func formatter(min: Int, max: Int) -> NumberFormatter {
        let f = NumberFormatter()
        f.locale = Locale(identifier: "pt_BR")
        f.numberStyle = .decimal
        f.usesGroupingSeparator = false
        f.minimumIntegerDigits = 1
        f.minimumFractionDigits = min
        f.maximumFractionDigits = max
        f.roundingMode = .halfUp
        return f
    }
    private static let fMM = formatter(min: 0, max: 1)
    private static let fCM = formatter(min: 1, max: 1) // sempre 1 casa: 189,8 · 1000,9
    private static let fM = formatter(min: 3, max: 3) // 3 casas igual ao visor da trena

    /// Número sem sufixo (vírgula decimal).
    static func formatNumber(_ mm: Double, _ u: LengthUnit) -> String {
        let v = fromMm(mm, u)
        let f: NumberFormatter = u == .MM ? fMM : (u == .CM ? fCM : fM)
        // arredonda pela representação decimal (evita 0,5 virar 0 por causa do binário)
        let dec = NSDecimalNumber(string: String(format: "%.6f", v))
        return f.string(from: dec) ?? String(v)
    }

    static func format(_ mm: Double, _ u: LengthUnit) -> String { formatNumber(mm, u) + " " + u.label }

    static func labelSeg(_ seg: Seg, _ u: LengthUnit) -> String { seg.valueMm.map { format($0, u) } ?? PENDING_LABEL }

    static func label(_ d: DimObj, _ u: LengthUnit) -> String { d.valueMm.map { format($0, u) } ?? "" }

    /// Lê o que foi digitado: vírgula ou ponto e sufixo opcional (mm, cm, m). Retorna mm.
    static func parseToMm(_ text: String, _ current: LengthUnit) -> Double? {
        var t = text.trimmingCharacters(in: .whitespaces).lowercased()
        var unit = current
        if t.hasSuffix("mm") { unit = .MM; t.removeLast(2) }
        else if t.hasSuffix("cm") { unit = .CM; t.removeLast(2) }
        else if t.hasSuffix("m") { unit = .M; t.removeLast(1) }
        t = t.trimmingCharacters(in: .whitespaces).replacingOccurrences(of: ",", with: ".")
        guard let v = Double(t), v.isFinite, v > 0 else { return nil }
        return toMm(v, unit)
    }
}

/// Calculadora simples: + − × ÷, %, parênteses, vírgula ou ponto.
enum Calc {
    static func eval(_ expr: String) -> Double? {
        let s = expr.replacingOccurrences(of: " ", with: "").replacingOccurrences(of: ",", with: ".")
            .replacingOccurrences(of: "×", with: "*").replacingOccurrences(of: "÷", with: "/").replacingOccurrences(of: "−", with: "-")
        if s.isEmpty { return nil }
        var p = Parser(Array(s))
        guard let v = try? p.parseExpr(), p.pos == p.s.count, v.isFinite else { return nil }
        return v
    }

    static func format(_ v: Double) -> String {
        let r = (v * 1_000_000).rounded() / 1_000_000
        var txt: String
        if r == r.rounded() && abs(r) < 1e12 { txt = String(format: "%.0f", r) } else {
            txt = String(format: "%.6f", r)
            while txt.hasSuffix("0") { txt.removeLast() }
            if txt.hasSuffix(".") { txt.removeLast() }
        }
        return txt.replacingOccurrences(of: ".", with: ",")
    }

    private struct Parser {
        let s: [Character]
        var pos = 0
        init(_ s: [Character]) { self.s = s }
        struct E: Error {}
        mutating func parseExpr() throws -> Double {
            var v = try parseTerm()
            while pos < s.count && (s[pos] == "+" || s[pos] == "-") {
                let op = s[pos]; pos += 1
                let r = try parseTerm()
                v = op == "+" ? v + r : v - r
            }
            return v
        }
        mutating func parseTerm() throws -> Double {
            var v = try parseUnary()
            while pos < s.count && (s[pos] == "*" || s[pos] == "/") {
                let op = s[pos]; pos += 1
                let r = try parseUnary()
                if op == "/" && r == 0 { throw E() }
                v = op == "*" ? v * r : v / r
            }
            return v
        }
        mutating func parseUnary() throws -> Double {
            if pos < s.count && s[pos] == "-" { pos += 1; return -(try parseUnary()) }
            if pos < s.count && s[pos] == "+" { pos += 1; return try parseUnary() }
            var v = try parseAtom()
            while pos < s.count && s[pos] == "%" { pos += 1; v /= 100 }
            return v
        }
        mutating func parseAtom() throws -> Double {
            if pos < s.count && s[pos] == "(" {
                pos += 1
                let v = try parseExpr()
                if pos >= s.count || s[pos] != ")" { throw E() }
                pos += 1
                return v
            }
            let st = pos
            while pos < s.count && (s[pos].isNumber || s[pos] == ".") { pos += 1 }
            if st == pos { throw E() }
            guard let d = Double(String(s[st..<pos])) else { throw E() }
            return d
        }
    }
}

/// Contas do orçamento e reais.
enum QuoteMath {
    static func cents(_ v: Double) -> Double { (v * 100).rounded() / 100 }
    static func lineTotal(_ i: QuoteItem) -> Double { cents(i.qty * i.unitValue) }
    /// Valor antes do desconto geral. Orçamento de sempre: soma dos itens. ORC-AMB: subtotal = soma dos ambientes, cada um já com o desconto dele.
    /// Ordem do desconto: individual (centavos) → subtotal → geral (centavos), igual ao Android, ao Windows e à tela do editor.
    static func original(_ q: Quote) -> Double {
        if !q.sections.isEmpty { return cents(q.sections.reduce(0) { $0 + sectionFinal($1) }) }
        return cents(q.items.reduce(0) { $0 + lineTotal($1) })
    }
    /// Valor do ambiente antes do desconto dele: o valor de venda digitado ou o sugerido.
    static func sectionBase(_ s: QuoteSection) -> Double { cents((s.manual ?? 0) > 0 ? (s.manual ?? 0) : s.sug) }
    static func sectionDiscount(_ s: QuoteSection) -> Double { cents(sectionBase(s) * min(max(s.discountPct, 0), 100) / 100) }
    static func sectionFinal(_ s: QuoteSection) -> Double { cents(sectionBase(s) - sectionDiscount(s)) }
    static func sectionsGross(_ q: Quote) -> Double { cents(q.sections.reduce(0) { $0 + sectionBase($1) }) }
    static func sectionsDiscount(_ q: Quote) -> Double { cents(q.sections.reduce(0) { $0 + sectionDiscount($1) }) }
    static func discountValue(_ q: Quote) -> Double { cents(original(q) * min(max(q.discountPct, 0), 100) / 100) }
    static func finalValue(_ q: Quote) -> Double { cents(original(q) - discountValue(q)) }
    /// Soma dos aditivos (não entra no desconto: o desconto é só do orçamento original).
    static func addendaTotal(_ q: Quote) -> Double { cents(q.addenda.reduce(0) { $0 + cents($1.value) }) }
    /// Total geral: orçamento (já com o desconto) + aditivos.
    static func grandTotal(_ q: Quote) -> Double { cents(finalValue(q) + addendaTotal(q)) }

    private static let brlF: NumberFormatter = {
        let f = NumberFormatter()
        f.locale = Locale(identifier: "pt_BR")
        f.numberStyle = .decimal
        f.minimumFractionDigits = 2; f.maximumFractionDigits = 2
        f.usesGroupingSeparator = true
        return f
    }()

    /// 1234.5 → "R$ 1.234,50".
    static func brl(_ v: Double) -> String { I18n.shared.money(cents(v)) }

    static func numStr(_ d: Double) -> String {
        if d == d.rounded() && abs(d) < 1e15 { return String(Int64(d)) }
        return String(d).replacingOccurrences(of: ".", with: ",")
    }
}

/// UNIDADE (Adauto 25/11): unidade de medida da tela, escolhida nos Ajustes (mm ou cm). Vale no editor de móveis
/// (passada como ?un= na mesma ponte do ?lang=) e na nota nova do caderno. Igual ao Android e ao Windows (UnitPref.kt).
/// Internamente tudo continua em mm: aqui só muda o que aparece e como o número digitado é lido.
/// Guardada em files/unidade.json (o mesmo arquivo nas 3 plataformas; entra no backup junto com a pasta files).
enum UnitPref {
    static let FILE = "unidade.json"

    /// Lê o arquivo dos Ajustes. Sem arquivo ou com conteúdo estranho = sem escolha (nil).
    static func parse(_ text: String?) -> LengthUnit? {
        guard let text = text,
              let r = text.range(of: "\"unidade\"\\s*:\\s*\"(mm|cm)\"", options: .regularExpression) else { return nil }
        return text[r].contains("\"cm\"") ? .CM : .MM
    }

    static func json(_ u: LengthUnit) -> String { "{\"v\":1,\"unidade\":\"\(u == .CM ? "cm" : "mm")\"}" }

    /// MEDIDAS-POLEGADAS (Adauto 06/12/2026): terceira opção dos Ajustes, polegadas. Só tela: as medidas continuam em mm e a nota do
    /// caderno continua gravando MM/CM/M (um app antigo lê "unidade":"in" como "sem escolha" = mm, sem quebrar nada).
    static func isInches(_ text: String?) -> Bool {
        guard let text = text else { return false }
        return text.range(of: "\"unidade\"\\s*:\\s*\"in\"", options: .regularExpression) != nil
    }
    static let jsonInches = "{\"v\":1,\"unidade\":\"in\"}"
    /// MEDIDAS-POL-INGLES (Adauto 06/12/2026): polegadas na tela = escolheu polegadas nos Ajustes, OU nunca escolheu unidade (mm/cm) e o app
    /// está em inglês. Escolheu mm ou cm → vale a escolha, em qualquer idioma. Só tela: nada é gravado e as medidas continuam em mm. Igual ao Android.
    static func inchesEfetivo(salvo: Bool, pref: LengthUnit?, lang: String) -> Bool { salvo || (pref == nil && lang == "en") }
    static func editor(_ pref: LengthUnit?, inches: Bool) -> String { inches ? "in" : editor(pref) }
    /// mm → polegada em 16 avos ("23 5/8\""). near = mais próximo (medida lida/cota); senão pra baixo (peça). Igual ao editor (UN.inStr).
    static func inches(_ mm: Double, near: Bool = true) -> String {
        guard mm.isFinite else { return "" }
        let v = abs(mm) / 25.4 * 16
        let n = Int(near ? v.rounded() : (v + 1e-6).rounded(.down))
        let w = n / 16, r = n % 16
        var x = max(r, 1), y = 16
        while y != 0 { (x, y) = (y, x % y) }
        let t = r > 0 ? (w > 0 ? "\(w) " : "") + "\(r / x)/\(16 / x)" : "\(w)"
        return (mm < 0 && n > 0 ? "-" : "") + t + "\""
    }

    /// O que vai pro editor (?un=). Sem escolha = mm (o editor sempre mostrou mm).
    static func editor(_ pref: LengthUnit?) -> String { pref == .CM ? "cm" : "mm" }

    /// Unidade da nota nova do caderno: a dos Ajustes; sem escolha = mm (padrão geral, decisão do Adauto 25/11: a nota nova
    /// deixa de nascer em cm). As notas antigas continuam com a unidade delas (guardada em cada nota).
    static func newNote(_ pref: LengthUnit?) -> LengthUnit { pref ?? .MM }

    /// mm → texto da tela, exato (só a vírgula anda): 695 → "69,5" em cm; 15 → "1,5"; 690 → "69". Em mm: "695".
    static func show(_ mm: Decimal, _ u: LengthUnit) -> String {
        let v = u == .CM ? mm / 10 : mm
        return NSDecimalNumber(decimal: v).description(withLocale: Locale(identifier: "en_US_POSIX")).replacingOccurrences(of: ".", with: ",")
    }

    static func show(_ mm: Int, _ u: LengthUnit) -> String { show(Decimal(mm), u) }

    /// Texto digitado → mm, exato. Aceita vírgula ou ponto: "69,5" e "69.5" em cm = 695 mm. nil se não for número.
    static func read(_ text: String, _ u: LengthUnit) -> Decimal? {
        let t = text.trimmingCharacters(in: .whitespaces).replacingOccurrences(of: ",", with: ".")
        guard t.range(of: "^-?([0-9]+\\.?[0-9]*|\\.[0-9]+)$", options: .regularExpression) != nil,
              let v = Decimal(string: t, locale: Locale(identifier: "en_US_POSIX")) else { return nil }
        return u == .CM ? v * 10 : v
    }
}
