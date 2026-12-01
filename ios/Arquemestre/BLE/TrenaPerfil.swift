import Foundation

/// Trena multimarca (pedido do Adauto, 01/12/2026): a BUSCA e a CONEXÃO não sabem de marca.
/// Quem entende a medida é o PERFIL. Trena nova = um perfil novo + uma linha em `TrenaPerfis.lista`.
/// Mesmo desenho do Android (ble/TrenaPerfil.kt). Especificação: engenharia/especificacoes/trena-multimarca.md

/// Uma característica GATT que o aparelho expõe.
struct GattChar: Equatable {
    var servico: String
    var uuid: String
    /// Aceita notificação ou indicação.
    var avisa: Bool
    /// Aceita escrita (com ou sem resposta).
    var escreve: Bool
}

/// O que o perfil pede à conexão: o que assinar e o que escrever, nessa ordem.
struct PlanoGatt {
    var assinar: [GattChar]
    var comandos: [(GattChar, [UInt8])]
}

/// Resultado de interpretar um quadro. Só `.distancia` pode virar medida na folha.
enum Leitura: Equatable {
    /// Distância já validada (tipo, quadro e faixa), em metros como a trena mandou.
    case distancia(Float)
    /// Quadro que o perfil conhece mas não é distância válida.
    case semMedida
    /// Formato que nenhum perfil validado conhece: só diagnóstico.
    case desconhecido

    /// Milímetro inteiro, igual ao visor (1,235 m → 1235 mm).
    var mm: Double? { if case .distancia(let m) = self { return BoschProtocol.metersToMm(m) }; return nil }
}

protocol TrenaPerfil {
    var id: String { get }
    var nome: String { get }
    /// true = tem formato de leitura conhecido e pode entregar medida.
    var interpretaMedida: Bool { get }
    /// true = modelo homologado (medida comparada com o visor): pode ir para a folha.
    /// false = mostra o valor lido, mas NÃO aplica (decisão do Adauto, 01/12/2026).
    var homologado: Bool { get }
    /// Só para destacar a trena na lista.
    func reconheceAnuncio(nome: String?, servicos: [String]) -> Bool
    /// nil = este perfil não serve para este aparelho.
    func plano(_ chars: [GattChar]) -> PlanoGatt?
    func interpreta(charUuid: String, quadro: [UInt8]) -> Leitura
}

extension TrenaPerfil {
    var homologado: Bool { interpretaMedida }
}

/// Perfil Bosch "MT" (o que o app já usava, GLM 50-27 CG): mesmas características, mesmo comando, mesmo parser.
struct PerfilBoschMt: TrenaPerfil {
    let id = "bosch-mt"
    let nome = "Bosch"
    let interpretaMedida = true

    func reconheceAnuncio(nome: String?, servicos: [String]) -> Bool {
        servicos.contains { BoschProtocol.isBoschService($0) } || (nome.map(BoschProtocol.nameMatches) ?? false)
    }

    func plano(_ chars: [GattChar]) -> PlanoGatt? {
        let cands = chars.filter { BoschProtocol.isBoschService($0.servico) || BoschProtocol.isBoschCharacteristic($0.uuid) }
        if cands.isEmpty { return nil }
        return PlanoGatt(assinar: cands.filter { $0.avisa }, comandos: cands.filter { $0.escreve }.map { ($0, BoschProtocol.ENABLE_AUTOSYNC) })
    }

    func interpreta(charUuid: String, quadro: [UInt8]) -> Leitura {
        if let m = BoschProtocol.parseMeasurementMeters(quadro) { return .distancia(m) }
        return .semMedida
    }
}

/// Sem perfil conhecido: conecta, liga o recebimento em tudo que avisa e mostra os bytes.
/// Não escreve nada no aparelho e NUNCA entrega medida.
struct PerfilDiagnostico: TrenaPerfil {
    let id = "diagnostico"
    let nome = "Sem perfil"
    let interpretaMedida = false
    private static let GENERICOS: Set<String> = ["1800", "1801", "00001800-0000-1000-8000-00805F9B34FB", "00001801-0000-1000-8000-00805F9B34FB"]

    func reconheceAnuncio(nome: String?, servicos: [String]) -> Bool { false }

    func plano(_ chars: [GattChar]) -> PlanoGatt? {
        PlanoGatt(assinar: chars.filter { $0.avisa && !Self.GENERICOS.contains($0.servico.uppercased()) }, comandos: [])
    }

    func interpreta(charUuid: String, quadro: [UInt8]) -> Leitura { .desconhecido }
}

/// Registro dos perfis. A ordem é a prioridade. Perfil novo entra aqui.
enum TrenaPerfis {
    static let lista: [TrenaPerfil] = [PerfilBoschMt()]

    static func doAnuncio(nome: String?, servicos: [String]) -> TrenaPerfil? {
        lista.first { $0.reconheceAnuncio(nome: nome, servicos: servicos) }
    }

    /// Nunca falha: sem correspondência, cai no diagnóstico.
    static func doGatt(_ chars: [GattChar]) -> (TrenaPerfil, PlanoGatt) {
        for p in lista { if let pl = p.plano(chars) { return (p, pl) } }
        let d = PerfilDiagnostico()
        return (d, d.plano(chars) ?? PlanoGatt(assinar: [], comandos: []))
    }
}

/// O que a tela mostra depois de conectar.
enum TrenaFase: Equatable {
    case NENHUMA
    /// "Conectada · aguardando medida"
    case AGUARDANDO_MEDIDA
    /// "Medida recebida"
    case MEDIDA_RECEBIDA
    /// "Conectada · leitura ainda não compatível"
    case LEITURA_NAO_COMPATIVEL
}

/// O que a tela "Ferramentas Bluetooth" mostra da trena conectada: o estado e o último valor (aplicado ou só lido).
struct TrenaTela: Equatable {
    var fase: TrenaFase = .NENHUMA
    var mm: Double? = nil
}

struct QuadroLido {
    var linha: String
    var mm: Double?
    var fase: TrenaFase
    /// Valor interpretado por perfil NÃO homologado: só para mostrar; nunca vai para a folha.
    var lidoMm: Double? = nil
}

/// Do quadro recebido até a decisão "vira medida ou não". Só `.distancia` de perfil que interpreta medida gera mm.
enum TrenaLeitor {
    static func processa(_ perfil: TrenaPerfil, charUuid: String, quadro: [UInt8], faseAtual: TrenaFase) -> QuadroLido {
        let hex = BoschProtocol.toHex(quadro)
        let l: Leitura = perfil.interpretaMedida ? perfil.interpreta(charUuid: charUuid, quadro: quadro) : .desconhecido
        switch l {
        case .distancia:
            let mm = l.mm ?? 0
            if !perfil.homologado {
                return QuadroLido(linha: hex + "  → lido \(Int(mm)) mm (modelo não homologado: não vai para a folha)", mm: nil, fase: .LEITURA_NAO_COMPATIVEL, lidoMm: mm)
            }
            return QuadroLido(linha: hex + "  → \(Int(mm)) mm", mm: mm, fase: .MEDIDA_RECEBIDA)
        case .semMedida:
            return QuadroLido(linha: hex + "  (sem medida)", mm: nil, fase: faseAtual)
        case .desconhecido:
            return QuadroLido(linha: hex + "  (formato desconhecido · \(charUuid.prefix(8)))", mm: nil, fase: .LEITURA_NAO_COMPATIVEL)
        }
    }

    /// A tela depois de um quadro. Quadro descartado pelo filtro não muda nada; fora de "conectada" também não.
    static func telaDepois(_ atual: TrenaTela, conectada: Bool, _ q: QuadroLido, descartada: Bool) -> TrenaTela {
        if !conectada || descartada { return atual }
        return TrenaTela(fase: q.fase, mm: q.mm ?? q.lidoMm ?? atual.mm)
    }

    static func faseAoConectar(_ perfil: TrenaPerfil, recebimentosLigados: Int) -> TrenaFase {
        perfil.interpretaMedida && perfil.homologado && recebimentosLigados > 0 ? .AGUARDANDO_MEDIDA : .LEITURA_NAO_COMPATIVEL
    }
}

/// Não reaplicar transmissão repetida ou antiga (regra aceita pelo Adauto em 01/12/2026):
///  (a) quadro idêntico byte a byte recebido menos de 1 s depois do anterior igual → descartado;
///  (b) qualquer quadro que chegue até 1,5 s depois de conectar ou reconectar → descartado.
/// A mesma medida tirada de novo (depois de 1 s) entra normalmente.
final class TrenaFiltro {
    private let janelaIgualMs: Int64
    private let janelaConexaoMs: Int64
    private var conectouMs: Int64 = Int64.min / 2
    private var ultimo: [UInt8]?
    private var ultimoMs: Int64 = 0

    init(janelaIgualMs: Int64 = 1000, janelaConexaoMs: Int64 = 1500) {
        self.janelaIgualMs = janelaIgualMs
        self.janelaConexaoMs = janelaConexaoMs
    }

    private var fechado = false

    /// Marca o instante de referência (relógio monotônico) a cada passo da preparação da conexão.
    func conectou(_ agoraMs: Int64) {
        fechado = false
        conectouMs = agoraMs
        ultimo = nil
    }

    /// Começou a conectar (ou desconectou): nada vira medida até o próximo `conectou`.
    func desconectou() {
        fechado = true
        ultimo = nil
    }

    /// Relógio monotônico em ms (não muda quando acertam a hora do aparelho).
    static func agoraMs() -> Int64 { Int64(ProcessInfo.processInfo.systemUptime * 1000) }

    /// true = pode virar medida.
    func aceita(_ quadro: [UInt8], _ agoraMs: Int64) -> Bool {
        if fechado || agoraMs - conectouMs < janelaConexaoMs { return false }
        let igual = ultimo == quadro && agoraMs - ultimoMs < janelaIgualMs
        ultimo = quadro
        ultimoMs = agoraMs
        return !igual
    }
}
