import SwiftUI
import UIKit
import WebKit

enum Screen: Equatable { case library, editor, quotes, agenda, moveis }
enum LibFilter: Equatable { case all, trash, folder(String) }

/// Estado do app inteiro (o "AppViewModel" do Android).
@MainActor
final class AppModel: ObservableObject {
    let store = Store()
    let ble = BoschBLE()
    let peer = PeerShare()
    let license = LicenseManager()

    @Published var index: LibIndex
    @Published var screen: Screen = .library
    /// Guia passo a passo: aparece sozinho na primeira vez (e no menu da biblioteca).
    @Published var showGuide = !UserDefaults.standard.bool(forKey: "arque.guideSeen") && !ProcessInfo.processInfo.arguments.contains("-demo")
    @Published var filter: LibFilter = .all
    /// UNIDADE (Adauto 25/11): mm ou cm nos Ajustes. Fica em files/unidade.json (entra no backup); nil = nunca escolheu
    /// (aí vale mm em tudo, inclusive na nota nova do caderno: decisão do Adauto 25/11). Internamente tudo continua em mm.
    @Published private(set) var unitPref: LengthUnit? = UnitPref.parse(try? String(contentsOf: AppPaths.files.appendingPathComponent(UnitPref.FILE), encoding: .utf8))

    func changeUnitPref(_ u: LengthUnit) {
        let f = AppPaths.files.appendingPathComponent(UnitPref.FILE)
        // gravação atômica (o arquivo anterior fica inteiro se o app morrer no meio)
        if (try? UnitPref.json(u).write(to: f, atomically: true, encoding: .utf8)) != nil { unitPref = u; unitInchesSaved = false }
    }
    /// MEDIDAS-POLEGADAS (Adauto 06/12/2026): polegadas nos Ajustes. unidade.json = {"unidade":"in"}; unitPref fica nil (nota nova em mm).
    @Published private var unitInchesSaved: Bool = UnitPref.isInches(try? String(contentsOf: AppPaths.files.appendingPathComponent(UnitPref.FILE), encoding: .utf8))
    /// MEDIDAS-POL-INGLES (Adauto 06/12/2026): "em inglês aparece automaticamente em polegadas". Quem nunca escolheu unidade nos Ajustes
    /// e está com o app em inglês vê polegadas (nada é gravado: é só o padrão de quem não escolheu). Escolha feita nos Ajustes sempre vale.
    var unitInches: Bool { UnitPref.inchesEfetivo(salvo: unitInchesSaved, pref: unitPref, lang: I18n.shared.lang) }
    func changeUnitInches() {
        let f = AppPaths.files.appendingPathComponent(UnitPref.FILE)
        if (try? UnitPref.jsonInches.write(to: f, atomically: true, encoding: .utf8)) != nil { unitPref = nil; unitInchesSaved = true }
    }
    /// Escolheu inglês (agora, no seletor de idioma) → polegadas. Abrir ou atualizar o app não muda nada; depois a pessoa troca nos Ajustes.
    func idiomaEscolhido(_ code: String, antes: String) {
        if code == "en" && antes != "en" && !unitInchesSaved { changeUnitInches() }
    }
    @Published private(set) var session: EditorSession?
    @Published var tabs: [String] = []
    @Published var toast: String? { didSet { if toast != nil { scheduleToastClear() } } }
    @Published var thumbVersion = 0

    /// Leituras da trena ainda não ligadas a uma cota (mais nova primeiro).
    @Published var recent: [Reading]
    @Published var trenaHidden = UserDefaults.standard.bool(forKey: "trenaHidden")
    @Published var trenaScale: CGFloat = {
        let v = UserDefaults.standard.double(forKey: "trenaScale")
        return v > 0 ? clamp(CGFloat(v), 0.5, 1.3) : 0.8
    }()

    var photoToNewPage = false
    @Published var pendingImport: String?
    /// Nota nova esperando o nome (a tela pergunta antes de criar).
    @Published var noteAsk: NoteAsk?
    @Published var askAnotherPhoto = false

    // agenda
    @Published private(set) var appointments: [Appointment]
    @Published var agendaOpenId: String?

    // orçamentos
    @Published private(set) var company: Company
    @Published private(set) var quotes: [Quote]
    @Published private(set) var logo: UIImage?

    // editor de móveis
    @Published var projVersion = 0
    var lastProjectId: String?
    /// Saiu do editor de móveis (Pronto/Fechar): a biblioteca reabre a tela do cliente deste projeto.
    var returnProjectId: String?
    @Published var pendingNewProject = false
    @Published var pendingProject: String?
    /// Código do plano de corte recebido pelo link do WhatsApp; o editor abre ele no modo corte.
    @Published var pendingCut: String?
    /// Abriu um link de projeto (cliente ou plano de corte): dá pra ver sem assinar; editar continua pedindo a assinatura.
    @Published var linkViewer = false
    /// Convite pronto pra mandar (abre a folha de compartilhar: WhatsApp e outros).
    @Published var cutShareText: String?
    nonisolated static let cutPrefix = "arquemestre-corte:"
    nonisolated static let cutURL = "https://adautoaraujo414-pixel.github.io/Arqueiro-measure/corte.html#d="
    nonisolated static let clientURL = "https://adautoaraujo414-pixel.github.io/Arqueiro-measure/p.html#d="

    nonisolated private static func cutCh(_ c: Character) -> Bool { c.isASCII && (c.isLetter || c.isNumber || c == "-" || c == "_") }
    /// Código do plano de corte num texto: o link do convite (…corte.html#d=…), arquemestre://corte?d=… ou "arquemestre-corte:…".
    nonisolated static func cutCode(from text: String) -> String? {
        let t = text.trimmingCharacters(in: .whitespacesAndNewlines)
        let raw: Substring
        if t.hasPrefix(cutPrefix) { raw = t.dropFirst(cutPrefix.count) }
        else if let r = t.range(of: "corte.html#d=") { raw = t[r.upperBound...] }
        else if let r = t.range(of: "/p.html#d=") { raw = t[r.upperBound...] }
        else if t.hasPrefix("arquemestre://corte"), let r = t.range(of: "d=") { raw = t[r.upperBound...] }
        else { return nil }
        let c = String(raw.prefix(while: cutCh))
        return c.count >= 8 ? c : nil
    }

    func openCutLink(_ code: String) {
        let t = code.trimmingCharacters(in: .whitespacesAndNewlines)
        guard let c = AppModel.cutCode(from: t) ?? ((t.count >= 8 && t.allSatisfy(AppModel.cutCh)) ? t : nil) else {
            toast = tr("Link do plano de corte incompleto. Peça pra enviar de novo."); return
        }
        if session != nil { flush() }
        pendingProject = nil; pendingNewProject = false
        pendingCut = c
        linkViewer = true
        screen = .moveis
    }

    /// Texto do convite (WhatsApp): o link abre o app; quem não tem baixa o Arquemestre.
    func cutInvite(_ code: String, _ name: String, _ title: String) -> String {
        let who = company.name.trimmingCharacters(in: .whitespaces)
        let proj = [name, title].map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }.joined(separator: " · ")
        let suf = proj.isEmpty ? "" : " (\(proj))"
        let head = who.isEmpty ? tr("📐 Você recebeu um plano de corte{0} no Arquemestre.", suf) : tr("📐 {0} te mandou o plano de corte{1} no Arquemestre.", who, suf)
        return head + "\n\n" + tr("Toque no link pra abrir (se ainda não tem o app, ele leva pra baixar o Arquemestre):") + "\n" + AppModel.cutURL + code
    }

    /// Projeto pro cliente: mensagem curta com o link limpo (abre no app ou leva pra baixar).
    func clientInvite(_ code: String, _ name: String, _ room: String) -> String {
        let who = company.name.trimmingCharacters(in: .whitespaces)
        let r = room.trimmingCharacters(in: .whitespaces).isEmpty ? tr("Cozinha") : room
        let head = who.isEmpty ? tr("🏠 Seu projeto em 3D ({0}).", r) : tr("🏠 {0} · seu projeto em 3D ({1}).", who, r)
        return head + "\n" + AppModel.clientURL + code
    }

    /// Quem ainda não tinha o app: a página do convite copia o link antes de mandar pra App Store.
    /// Na primeira abertura, se tem um link copiado, o app mostra um botão "Colar" do sistema (PasteButton):
    /// o app só lê o que está copiado se a pessoa tocar nele (sem o aviso "Permitir colar?").
    @Published var cutPasteOffer = false

    func checkCutClipboard() {
        let k = "arque.cutclip"
        if UserDefaults.standard.bool(forKey: k) || ProcessInfo.processInfo.arguments.contains("-demo") { return }
        UserDefaults.standard.set(true, forKey: k)
        // só confere SE tem um link copiado (não lê o conteúdo)
        let web: Set<PartialKeyPath<UIPasteboard.DetectedValues>> = [\UIPasteboard.DetectedValues.probableWebURL]
        Task { @MainActor [weak self] in
            guard let found = try? await UIPasteboard.general.detectedPatterns(for: web),
                  found.contains(\UIPasteboard.DetectedValues.probableWebURL) else { return }
            self?.cutPasteOffer = true
        }
    }

    /// Tocou no "Colar" do aviso: abre o plano de corte se o que foi copiado for o link do convite.
    func pastedCut(_ items: [String]) {
        cutPasteOffer = false
        guard let s = items.first(where: { AppModel.cutCode(from: $0) != nil }) else {
            toast = tr("O que está copiado não é um link de plano de corte."); return
        }
        openCutLink(s)
    }
    @Published var moveisView = false
    var moveisSink: ((Double) -> Void)?
    private var links: [String: String]

    private var saveWork: DispatchWorkItem?
    private let io = DispatchQueue(label: "arque.io", qos: .userInitiated)
    private var toastWork: DispatchWorkItem?

    static let MAX_RECENT = 30

    init() {
        index = store.loadIndex()
        recent = store.loadReadings()
        appointments = store.loadAgenda().sorted { $0.startMs < $1.startMs }
        company = store.loadCompany()
        quotes = store.loadQuotes()
        logo = UIImage(contentsOfFile: store.logoFile.path)
        links = store.loadLinks()
        ble.onReading = { [weak self] r in Task { @MainActor in self?.onReading(r) } }
        Reminders.rescheduleAll(appointments)
        #if DEBUG
        let args = ProcessInfo.processInfo.arguments
        if args.contains("-demo") {
            DemoData.seedIfEmpty(self)
            if let i = args.firstIndex(of: "-screen"), i + 1 < args.count {
                switch args[i + 1] {
                case "editor": if let n = index.notes.first(where: { $0.name.hasPrefix(tr("Cozinha")) }) { openNote(n.id) }
                case "agenda": screen = .agenda
                case "quotes": screen = .quotes
                case "moveis": screen = .moveis
                case "moveis3d", "moveisplanta", "moveissala", "moveiscores", "moveiscloset", "moveiscorte", "moveis2d", "moveisled", "moveisledbar": screen = .moveis
                default: break
                }
            }
        }
        #endif
        // MEDIDAS-POLEGADAS: no FIM do init (CI iOS 06/12/2026: capturar self antes de todas as propriedades não compila)
        I18n.aoEscolher = { [weak self] code, antes in self?.idiomaEscolhido(code, antes: antes) }
    }

    /// Capturas automáticas: não pede permissões (o aviso cobriria a tela).
    static var isDemo: Bool {
        #if DEBUG
        return ProcessInfo.processInfo.arguments.contains("-demo")
        #else
        return false
        #endif
    }

    private func scheduleToastClear() {
        toastWork?.cancel()
        let w = DispatchWorkItem { [weak self] in self?.toast = nil }
        toastWork = w
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.6, execute: w)
    }

    func setTrenaHidden(_ v: Bool) { trenaHidden = v; UserDefaults.standard.set(v, forKey: "trenaHidden") }
    func setTrenaScale(_ v: CGFloat) { trenaScale = clamp(v, 0.5, 1.3); UserDefaults.standard.set(Double(trenaScale), forKey: "trenaScale") }

    // ---------- biblioteca ----------
    private func updateIndex(_ n: LibIndex) {
        index = n
        let s = store
        io.async { s.saveIndex(n) }
    }

    func addFolder(_ name: String) {
        let t = name.trimmingCharacters(in: .whitespaces)
        if t.isEmpty { return }
        var n = index; n.folders.append(Folder(name: t)); updateIndex(n)
    }

    private func upsertMeta(_ note: Note) {
        var n = index
        let m = note.meta()
        if let i = n.notes.firstIndex(where: { $0.id == note.id }) { n.notes[i] = m } else { n.notes.append(m) }
        updateIndex(n)
    }

    /// Nome sugerido pra nota nova (o usuário confirma ou troca antes de criar).
    func suggestedNoteName(project: String? = nil) -> String {
        if let pid = project, let p = moveisProjects().first(where: { $0.id == pid }), !defaultProjName(p) { return p.name }
        return tr("Nota {0}", index.notes.filter { !$0.trash }.count + 1)
    }

    /// Cria a nota com o nome que o usuário escreveu; só fica ligada a um projeto quando veio de "Nova nota ligada a este projeto".
    @discardableResult
    func createNamedNote(_ name: String, project: String? = nil) -> String {
        let keep = lastProjectId
        lastProjectId = project
        let id = createNote(name: name)
        lastProjectId = project ?? keep
        // nome escolhido diferente do cliente: a nota fica ligada ao projeto mas guarda o próprio nome
        if let pid = project, let p = moveisProjects().first(where: { $0.id == pid }), name.trimmingCharacters(in: .whitespacesAndNewlines) != p.name.trimmingCharacters(in: .whitespaces) {
            var f = Set(UserDefaults.standard.stringArray(forKey: "noteFreeNames") ?? []); f.insert(id)
            UserDefaults.standard.set(Array(f), forKey: "noteFreeNames")
        }
        return id
    }

    @discardableResult
    func createNote(name: String? = nil) -> String {
        var folder: String?
        if case .folder(let f) = filter { folder = f }
        // nota nova ligada a um projeto já nasce com o nome do cliente
        let proj = lastProjectId.flatMap { pid in moveisProjects().first { $0.id == pid } }.flatMap { defaultProjName($0) ? nil : $0 }
        let typed = (name ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        var n = Note(name: !typed.isEmpty ? typed : (proj?.name ?? tr("Nota {0}", index.notes.filter { !$0.trash }.count + 1)), folderId: folder)
        n.unit = UnitPref.newNote(unitPref) // UNIDADE (25/11): a dos Ajustes; sem escolha = mm (decisão do Adauto)
        if let p = lastProjectId {
            links[n.id] = p
            store.saveLinks(links)
            if let pr = proj, typed.isEmpty || typed == pr.name { setLinkName(n.id, pr.name) }
            projVersion += 1
        }
        store.saveNote(n)
        upsertMeta(n)
        writeThumb(n)
        return n.id
    }

    private func closeIfOpen(_ id: String) {
        if session?.state.note.id == id { flush(); session = nil }
        tabs.removeAll { $0 == id }
    }

    private func mutateNote(_ id: String, _ f: @escaping (inout Note) -> Void) {
        closeIfOpen(id)
        if tabs.isEmpty && screen == .editor { screen = .library }
        guard var n = store.loadNote(id) else { return }
        f(&n)
        store.saveNote(n)
        upsertMeta(n)
    }

    func renameNote(_ id: String, _ name: String) {
        let t = name.trimmingCharacters(in: .whitespaces); if t.isEmpty { return }
        mutateNote(id) { $0.name = t }
    }
    func pinNote(_ id: String, _ v: Bool) { mutateNote(id) { $0.pinned = v } }
    func lockNote(_ id: String, _ v: Bool) { mutateNote(id) { $0.locked = v } }
    func moveNote(_ id: String, _ folder: String?) { mutateNote(id) { $0.folderId = folder } }
    func trashNote(_ id: String, _ v: Bool) { mutateNote(id) { $0.trash = v } }

    func deleteForever(_ id: String) {
        closeIfOpen(id)
        store.deleteNote(id)
        var n = index; n.notes.removeAll { $0.id == id }; updateIndex(n)
    }

    func copyNote(_ id: String) {
        guard var c = store.loadNote(id) else { return }
        c.id = newId(); c.name += tr(" (cópia)"); c.createdMs = nowMs(); c.pinned = false; c.trash = false
        store.saveNote(c)
        upsertMeta(c)
        writeThumb(c)
    }

    // ---------- editor ----------
    func openNote(_ id: String) {
        guard let meta = index.notes.first(where: { $0.id == id }) else { return }
        if meta.locked { toast = tr("Nota bloqueada. Remova o bloqueio no menu da nota."); return }
        if session?.state.note.id == id { screen = .editor; return }
        guard let note = store.loadNote(id) else { toast = tr("Não foi possível abrir a nota"); return }
        flush()
        session = EditorSession(note) { [weak self] n in self?.scheduleSave(n) }
        if !tabs.contains(id) { tabs.append(id) }
        screen = .editor
    }

    func closeTab(_ id: String) {
        closeIfOpen(id)
        if let next = tabs.last { openNote(next) } else { screen = .library }
    }

    func closeEditor() { flush(); screen = .library }

    func tabName(_ id: String) -> String { index.notes.first { $0.id == id }?.name ?? tr("Nota") }

    private func scheduleSave(_ note: Note) {
        saveWork?.cancel()
        let w = DispatchWorkItem { [weak self] in
            guard let self = self else { return }
            let s = self.store
            self.io.async { s.saveNote(note) }
            self.upsertMeta(note)
            self.writeThumb(note)
        }
        saveWork = w
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6, execute: w)
    }

    /// Grava agora (ao sair da nota ou do app).
    func flush() {
        guard let s = session else { return }
        saveWork?.cancel()
        let n = s.state.note
        let st = store
        io.async { st.saveNote(n) }
        upsertMeta(n)
        writeThumb(n)
    }

    // ---------- miniaturas ----------
    private func thumbFile(_ id: String) -> URL { store.thumbsDir.appendingPathComponent("\(id).png") }

    private func writeThumb(_ note: Note) {
        let url = thumbFile(note.id)
        DispatchQueue.global(qos: .utility).async {
            let img = Export.thumb(note)
            try? img.pngData()?.write(to: url)
            DispatchQueue.main.async { self.thumbVersion &+= 1 }
        }
    }

    /// Miniatura da nota; se ainda não existe (nota vinda de backup, por exemplo), desenha uma vez em segundo plano.
    private var thumbPending = Set<String>()
    func loadThumb(_ id: String) -> UIImage? {
        if let img = UIImage(contentsOfFile: thumbFile(id).path) { return img }
        if !thumbPending.contains(id) {
            thumbPending.insert(id)
            let st = store
            DispatchQueue.global(qos: .utility).async {
                guard let n = st.loadNote(id) else { return }
                Task { @MainActor in self.writeThumb(n) }
            }
        }
        return nil
    }

    // ---------- fotos ----------
    private func placePhoto(_ s: EditorSession, _ name: String, _ w: Int, _ h: Int) {
        if photoToNewPage {
            photoToNewPage = false
            s.state.addPage(s.state.note.pages.count, .BLANK)
            s.goToPage(s.state.pageIdx)
        }
        s.addPhoto(name, w, h)
    }

    private func importPhoto(_ data: Data, ext: String) -> (String, Int, Int)? {
        guard let name = try? store.importImage(data: data, ext: ext), let size = ImageCache.orientedSize(store.imageFile(name)) else { return nil }
        return (name, size.0, size.1)
    }

    func addPhotos(_ datas: [(Data, String)]) {
        guard let s = session else { return }
        if datas.isEmpty { photoToNewPage = false; return }
        if datas.count == 1 {
            if let r = importPhoto(datas[0].0, ext: datas[0].1) { placePhoto(s, r.0, r.1, r.2) } else { toast = tr("Não foi possível adicionar a foto") }
            return
        }
        let newPage = photoToNewPage
        photoToNewPage = false
        var ok: [(String, Int, Int)] = []
        var fail = 0
        for (d, e) in datas { if let r = importPhoto(d, ext: e) { ok.append(r) } else { fail += 1 } }
        let placed = s.addPhotos(ok, newPage: newPage)
        toast = tr("{0} fotos adicionadas", placed) + (fail > 0 ? tr(" · {0} não abriram", fail) : "") + (placed < ok.count ? tr(" · limite de folhas atingido") : "")
    }

    /// Foto da câmera: guarda também na galeria do iPhone (não se perde).
    func addCameraPhoto(_ img: UIImage) {
        UIImageWriteToSavedPhotosAlbum(img, nil, nil, nil)
        guard let d = img.jpegData(compressionQuality: 0.92) else { return }
        guard let s = session, let r = importPhoto(d, ext: "jpg") else { toast = tr("Não foi possível adicionar a foto"); return }
        placePhoto(s, r.0, r.1, r.2)
        askAnotherPhoto = true
    }

    // ---------- leituras da trena ----------
    private func persistRecent() { let l = recent, s = store; io.async { s.saveReadings(l) } }

    private func onReading(_ r: Reading) {
        if let sink = moveisSink, screen == .moveis { sink(r.mm); return }
        if let s = session, screen == .editor, s.state.assignReading(r) != nil { return }
        recent.insert(r, at: 0)
        if recent.count > AppModel.MAX_RECENT { recent.removeLast(recent.count - AppModel.MAX_RECENT) }
        persistRecent()
    }

    func applyRecent(_ r: Reading) {
        guard let s = session else { return }
        if s.state.assignReading(r) != nil { recent.removeAll { $0.id == r.id }; persistRecent() } else { toast = tr("Toque numa seta de cota primeiro") }
    }

    func onDimTap(_ id: String) {
        guard let s = session, let d = s.state.selected?.asDim, d.id == id, !d.locked, d.valueMm == nil, let r = recent.first else { return }
        if s.state.assignReading(r) != nil { recent.removeFirst(); persistRecent() }
    }

    func onSegTap(_ id: String, _ seg: Int) {
        guard let s = session, let r = s.state.selected?.asRoom, r.id == id, !r.locked, r.segs.indices.contains(seg), r.segs[seg].valueMm == nil, let rd = recent.first else { return }
        if s.state.assignReading(rd) != nil { recent.removeFirst(); persistRecent() }
    }

    func discardRecent(_ r: Reading) { recent.removeAll { $0.id == r.id }; persistRecent() }

    // ---------- exportar ----------
    func exportPdf() -> URL? {
        guard let s = session else { return nil }
        flush()
        let url = Export.tempURL("\(s.state.note.name).pdf")
        do { try Export.pdf(s.state.note, to: url); return url } catch { toast = tr("Falhou: {0}", error.localizedDescription); return nil }
    }

    func exportPng() -> URL? {
        guard let s = session else { return nil }
        let url = Export.tempURL("\(s.state.note.name).png")
        do { try Export.png(s.state.note, page: s.state.pageIdx, to: url); return url } catch { toast = tr("Falhou ao gerar a imagem"); return nil }
    }

    func exportCsv() -> URL? {
        guard let s = session else { return nil }
        let url = Export.tempURL("\(s.state.note.name)-medidas.csv")
        do { try Data(Export.csv(s.state.note).utf8).write(to: url); return url } catch { return nil }
    }

    func makeBackup() -> URL? {
        flush()
        // O flush grava na fila de disco; termina as gravações antes de copiar os dados.
        io.sync {}
        let df = DateFormatter(); df.dateFormat = "yyyy-MM-dd"
        let url = Export.tempURL("arquemestre-backup-\(df.string(from: Date())).zip")
        do { try DataBackup.fullBackup(to: url); return url } catch { toast = tr("Falhou o backup: {0}", error.localizedDescription); return nil }
    }

    // MARK: sincronizar com outro aparelho (Wi-Fi)
    /// Grava a nota aberta e espera a fila de gravação antes de comparar ou gravar o que veio do outro aparelho.
    func syncPrepare() { flush(); io.sync {} }
    /// Cópia de segurança antes de gravar (na pasta do app no Arquivos).
    nonisolated func syncBackup() { DataBackup.autoBackup(force: true) }
    /// Relê tudo do disco depois de receber (igual ao restaurar backup).
    func syncReload() {
        io.sync {}
        session = nil
        tabs = []
        index = store.loadIndex()
        appointments = store.loadAgenda().sorted { $0.startMs < $1.startMs }
        quotes = store.loadQuotes()
        Reminders.rescheduleAll(appointments)
        // o editor de móveis lê os projetos do arquivo (projects.json) quando abre: não precisa apagar nada dele
        projVersion += 1
        screen = .library
        toast = tr("Dados do outro aparelho recebidos")
    }

    func restore(from url: URL) {
        let access = url.startAccessingSecurityScopedResource()
        defer { if access { url.stopAccessingSecurityScopedResource() } }
        flush()
        do {
            // Nenhuma gravação da versão anterior pode alcançar a pasta já restaurada.
            io.sync {}
            try DataBackup.restore(from: url)
            session = nil
            tabs = []
            index = store.loadIndex()
            recent = store.loadReadings()
            appointments = store.loadAgenda().sorted { $0.startMs < $1.startMs }
            company = store.loadCompany()
            quotes = store.loadQuotes()
            logo = UIImage(contentsOfFile: store.logoFile.path)
            links = store.loadLinks()
            Reminders.rescheduleAll(appointments)
            // o editor de móveis relê os projetos do arquivo restaurado
            WKWebsiteDataStore.default().removeData(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes(), modifiedSince: .distantPast) {}
            projVersion += 1
            screen = .library
            toast = tr("Backup restaurado")
        } catch {
            toast = (error as? LocalizedError)?.errorDescription ?? tr("Backup inválido: nada foi alterado")
        }
    }

    // ---------- agenda ----------
    func saveAppt(_ a: Appointment) {
        if let i = appointments.firstIndex(where: { $0.id == a.id }) { appointments[i] = a } else { appointments.append(a) }
        appointments.sort { $0.startMs < $1.startMs }
        let l = appointments, s = store
        io.async { s.saveAgenda(l) }
        if !AppModel.isDemo { Reminders.requestPermission() }
        Reminders.rescheduleAll(appointments)
    }

    func deleteAppt(_ id: String) {
        appointments.removeAll { $0.id == id }
        let l = appointments, s = store
        io.async { s.saveAgenda(l) }
        Reminders.rescheduleAll(appointments)
    }

    func openAppointment(_ id: String) { agendaOpenId = id; screen = .agenda }

    func knownClients() -> [ClientRef] {
        let proj = MoveisProjects.clients()
        let have = Set(proj.map { $0.name.lowercased() })
        var seen = Set<String>()
        let fromQuotes = quotes.map { $0.clientName.trimmingCharacters(in: .whitespaces) }
            .filter { !$0.isEmpty && !have.contains($0.lowercased()) && seen.insert($0.lowercased()).inserted }
            .map { ClientRef(name: $0) }
        return (proj + fromQuotes).sorted { $0.name.lowercased() < $1.name.lowercased() }
    }

    // ---------- projetos do editor de móveis ----------
    func moveisProjects() -> [MoveisProjects.P] { MoveisProjects.list() }
    func newMoveisProject() { pendingProject = nil; pendingNewProject = true; pendingNewName = nil; pendingLinkNote = nil; contextNoteId = nil; screen = .moveis }

    // ---------- nota ↔ projeto do mesmo cliente (acesso rápido) ----------
    /// Nota de onde a pessoa abriu o editor de móveis (o editor puxa o nome do cliente dela).
    var contextNoteId: String?
    /// Projeto novo já no nome do cliente (e a nota que fica ligada a ele quando o editor criar o projeto).
    var pendingNewName: String?
    var pendingLinkNote: String?

    func newProjectForClient(_ name: String, _ noteId: String?) {
        if session != nil { flush() }
        let t = name.trimmingCharacters(in: .whitespaces)
        pendingProject = nil; pendingNewProject = true
        pendingNewName = (t.isEmpty || defaultNoteName(t) || t.range(of: #"^(projeto|project|proyecto)\s+\d{1,2}/\d{1,2}"#, options: [.regularExpression, .caseInsensitive]) != nil) ? nil : t
        pendingLinkNote = noteId
        if let n = noteId { contextNoteId = n }
        screen = .moveis
    }
    func newProjectForNote(_ noteId: String) {
        guard let n = index.notes.first(where: { $0.id == noteId }) else { return }
        newProjectForClient(n.name, noteId)
    }
    /// O editor de móveis criou/abriu um projeto: liga a nota que estava esperando.
    func onEditorProject(_ id: String) {
        lastProjectId = id
        if let nid = pendingLinkNote { pendingLinkNote = nil; linkProject(nid, id) }
        projVersion += 1
    }
    /// Lista de notas pro editor procurar a nota do cliente (JSON).
    func notesJson() -> String {
        let df = DateFormatter(); df.dateStyle = .short; df.timeStyle = .none
        let arr: [[String: Any]] = index.notes.filter { !$0.trash }.sorted { $0.createdMs > $1.createdMs }.map { n in
            ["id": n.id, "name": n.name, "date": df.string(from: Date(timeIntervalSince1970: Double(n.createdMs) / 1000)), "proj": linkedProject(n.id) != nil]
        }
        return JsonCodec.string(arr)
    }
    /// Nota aberta (ou de onde veio): o editor já preenche o nome do cliente com ela.
    func contextNoteJson() -> String {
        guard let id = contextNoteId ?? session?.state.note.id, let n = index.notes.first(where: { $0.id == id && !$0.trash }), !defaultNoteName(n.name) else { return "" }
        return JsonCodec.string(["id": n.id, "name": n.name] as [String: Any])
    }
    /// "📝 Nota" no editor de móveis: abre a nota ligada ao projeto; se não tem, cria uma já no nome do cliente.
    func openNoteOf(_ projectId: String) {
        let live = index.notes.filter { !$0.trash }
        // 1) a nota ligada a este projeto · 2) a nota que já existe deste mesmo cliente (outro projeto dele) · 3) só então cria
        let nid = notesOfProject(projectId).first { id in live.contains { $0.id == id } }
            ?? live.filter { clientSet(note: nil, proj: projectId).notes.contains($0.id) }.max { $0.createdMs < $1.createdMs }?.id
        lastProjectId = projectId
        if let n = nid { openNote(n) } else { openNote(createNote()) }
    }
    func setProjectTitle(_ id: String, _ title: String) { MoveisProjects.setTitle(id, title); projVersion += 1 }
    /// Abre o projeto da nota direto (se ligada) — acesso rápido.
    @discardableResult
    func openProjectOfNote(_ noteId: String) -> Bool {
        guard let pid = linkedProject(noteId), moveisProjects().contains(where: { $0.id == pid }) else { return false }
        if session != nil { flush() }
        contextNoteId = noteId
        openProject(pid)
        return true
    }
    func isDefaultProj(_ p: MoveisProjects.P) -> Bool { defaultProjName(p) }
    func isDefaultNote(_ s: String) -> Bool { defaultNoteName(s) }
    func deleteMoveisProject(_ id: String) { MoveisProjects.delete(id); if lastProjectId == id { lastProjectId = nil }; projVersion += 1 }
    func renameMoveisProject(_ id: String, _ name: String) { MoveisProjects.rename(id, name); projVersion += 1 }
    /// Status do projeto (orc, fech, prod, fin), o mesmo que o editor grava em projects.json.
    func setProjectStatus(_ id: String, _ status: String) { MoveisProjects.setStatus(id, status); projVersion += 1 }
    func linkedProject(_ noteId: String) -> String? { links[noteId] }
    func linkProject(_ noteId: String, _ projectId: String?) {
        if let p = projectId { links[noteId] = p } else { links.removeValue(forKey: noteId) }
        store.saveLinks(links)
        if let p = projectId { _ = syncPair(noteId, p, moveisProjects()) } else { setLinkName(noteId, nil) }
        projVersion += 1
    }

    // ---------- nota e projeto do mesmo cliente ficam com o mesmo nome ----------

    /// Último nome em comum de cada par nota↔projeto (pra saber qual dos dois foi renomeado depois).
    private var linkNames: [String: String] {
        get { (UserDefaults.standard.dictionary(forKey: "arque.linknames") as? [String: String]) ?? [:] }
        set { UserDefaults.standard.set(newValue, forKey: "arque.linknames") }
    }
    private func setLinkName(_ noteId: String, _ name: String?) { var d = linkNames; d[noteId] = name; linkNames = d }

    private func defaultNoteName(_ s: String) -> Bool {
        let t = s.trimmingCharacters(in: .whitespaces)
        return t.isEmpty || t.range(of: #"^(nota|note)(\s+\d+)?(\s*\((cópia|copia|copy)\))*$"#, options: [.regularExpression, .caseInsensitive]) != nil
    }
    private func defaultProjName(_ p: MoveisProjects.P) -> Bool {
        p.auto || p.name.isEmpty || p.name == tr("Projeto sem nome") || p.name == "Projeto sem nome"
            || p.name.range(of: #"^(projeto|project|proyecto)\s+\d{1,2}/\d{1,2}"#, options: [.regularExpression, .caseInsensitive]) != nil
    }

    /// Junta o nome da nota e do projeto ligados: o nome de cliente (o que não é "Nota 3" nem "Projeto 26/10 19:46")
    /// vale pros dois. Se os dois têm nome, quem foi renomeado por último manda; na primeira vez, o da nota.
    private func syncPair(_ noteId: String, _ pid: String, _ projs: [MoveisProjects.P]) -> Bool {
        guard let n = index.notes.first(where: { $0.id == noteId && !$0.trash }), let p = projs.first(where: { $0.id == pid }) else { return false }
        let nName = n.name.trimmingCharacters(in: .whitespaces), pName = p.name.trimmingCharacters(in: .whitespaces)
        let nDef = defaultNoteName(nName), pDef = defaultProjName(p)
        let last = linkNames[noteId]
        var target: String?
        if nName == pName { target = (nDef && pDef) ? nil : nName }
        else if let l = last, nName == l, !pDef { target = pName }   // o projeto foi renomeado
        else if let l = last, pName == l, !nDef { target = nName }   // a nota foi renomeada
        else if !nDef { target = nName }
        else if !pDef { target = pName }
        guard let t = target else { return false }
        var changed = false
        if nName != t { renameNoteKeepOpen(noteId, t); changed = true }
        if pName != t || p.auto { MoveisProjects.rename(pid, t); changed = true }
        setLinkName(noteId, t)
        return changed
    }

    /// Confere todos os pares nota↔projeto (ao abrir a biblioteca, depois de renomear algo).
    func syncLinkedNames() {
        let projs = moveisProjects()
        var changed = false
        let free = Set(UserDefaults.standard.stringArray(forKey: "noteFreeNames") ?? [])
        for (noteId, pid) in links where !free.contains(noteId) && syncPair(noteId, pid, projs) { changed = true }
        if changed { projVersion += 1 }
    }

    /// Renomeia a nota sem fechar o editor se ela estiver aberta.
    private func renameNoteKeepOpen(_ id: String, _ name: String) {
        if let s = session, s.state.note.id == id {
            s.state.renameNoteSilently(name)
            upsertMeta(s.state.note)
            return
        }
        var ix = index
        if let i = ix.notes.firstIndex(where: { $0.id == id }) { ix.notes[i].name = name; updateIndex(ix) }
        let st = store
        io.async { if var n = st.loadNote(id) { n.name = name; st.saveNote(n) } }
    }
    func notesOfProject(_ pid: String) -> [String] { links.filter { $0.value == pid }.map(\.key) }
    func openProject(_ id: String) { pendingProject = id; screen = .moveis }

    // ---------- pastas: o cliente (notas e projetos) muda de pasta junto ----------

    /// Pasta que ainda existe (se a pasta sumiu, o item volta pra fora das pastas).
    func liveFolder(_ id: String?) -> String? { guard let f = id, index.folders.contains(where: { $0.id == f }) else { return nil }; return f }
    private func clientKey(_ s: String) -> String { s.trimmingCharacters(in: .whitespaces).lowercased() }
    private func projKey(_ p: MoveisProjects.P) -> String { (defaultProjName(p) || p.corte || p.cliente) ? "id:" + p.id : clientKey(p.name) }
    private func noteKey(_ n: NoteMeta, _ pk: [String: String]) -> String? {
        if let pid = linkedProject(n.id), let k = pk[pid] { return k }
        return defaultNoteName(n.name) ? nil : clientKey(n.name)
    }

    /// Pasta de cada projeto: a que foi escolhida; nos projetos de antes, a pasta da nota do mesmo cliente.
    func projectFolders(_ projs: [MoveisProjects.P]) -> [String: String] {
        var pk: [String: String] = [:]
        for p in projs { pk[p.id] = projKey(p) }
        var noteFolder: [String: String] = [:]
        for n in index.notes where !n.trash {
            guard let f = liveFolder(n.folderId), let k = noteKey(n, pk), noteFolder[k] == nil else { continue }
            noteFolder[k] = f
        }
        var out: [String: String] = [:]
        for p in projs { if let f = p.folderSet ? liveFolder(p.folder) : noteFolder[pk[p.id]!] { out[p.id] = f } }
        return out
    }

    /// Tudo do mesmo cliente, do jeito que a biblioteca junta no quadro: notas e projetos.
    private func clientSet(note: String?, proj: String?) -> (notes: Set<String>, projs: Set<String>) {
        let projs = moveisProjects()
        var pk: [String: String] = [:]
        for p in projs { pk[p.id] = projKey(p) }
        let notes = index.notes.filter { !$0.trash }
        let key = proj.flatMap { pk[$0] } ?? note.flatMap { id in notes.first { $0.id == id }.flatMap { noteKey($0, pk) } }
        var ps = Set<String>(), ns = Set<String>()
        if let k = key { ps = Set(projs.filter { pk[$0.id] == k }.map(\.id)) }
        if !ps.isEmpty, let k = key { ns = Set(notes.filter { noteKey($0, pk) == k }.map(\.id)) }
        if let n = note { ns.insert(n) }
        if let p = proj { ps.insert(p) }
        return (ns, ps)
    }

    /// Muda o cliente de pasta: a nota e o(s) projeto(s) dele vão juntos e saem do lugar de antes.
    func moveClient(note: String?, proj: String?, folder: String?) {
        let set = clientSet(note: note, proj: proj)
        let f = liveFolder(folder)
        for id in set.notes { moveNote(id, f) }
        if !set.projs.isEmpty { MoveisProjects.setFolder(set.projs, f) }
        projVersion += 1
        let whereName = index.folders.first { $0.id == f }?.name ?? tr("fora das pastas")
        toast = (!set.projs.isEmpty && !set.notes.isEmpty) ? tr("Nota e projeto do cliente foram juntos pra: {0}", whereName) : tr("Movido pra: {0}", whereName)
    }

    // ---------- orçamentos ----------
    func setLogo(_ img: UIImage) {
        let k = min(1, 800 / max(img.size.width, img.size.height))
        let size = CGSize(width: max(1, img.size.width * k), height: max(1, img.size.height * k))
        let small = UIGraphicsImageRenderer(size: size).image { _ in img.draw(in: CGRect(origin: .zero, size: size)) }
        try? small.pngData()?.write(to: store.logoFile)
        logo = small
    }
    func clearLogo() { logo = nil; try? FileManager.default.removeItem(at: store.logoFile) }
    func saveCompany(_ c: Company) { company = c; let s = store; io.async { s.saveCompany(c) } }

    /// Orçamento criado pelo editor de móveis: abre direto nele; ao sair, volta pro projeto.
    var pendingQuoteId: String?
    var quotesBackProject: String?

    // ---- fotos do projeto no orçamento: abre o projeto no 3D em modo foto e volta com as fotos ----
    var pendingPhotoMode = false
    var photoQuoteId: String?
    /// Arquivo de uma foto do orçamento (fica junto dos arquivos do editor de móveis).
    func quotePhotoFile(_ name: String) -> URL { AppPaths.moveis.appendingPathComponent(name) }
    /// Nome de foto do orçamento que o editor grava: orcfoto_<letras, números, _ . ->.jpg
    nonisolated static func quotePhotoNameOk(_ n: String) -> Bool {
        guard n.hasPrefix("orcfoto_"), n.hasSuffix(".jpg") else { return false }
        let mid = n.dropFirst(8).dropLast(4)
        return mid.count >= 1 && mid.count <= 80 && mid.allSatisfy { $0.isASCII && ($0.isLetter || $0.isNumber || $0 == "_" || $0 == "." || $0 == "-") }
    }
    func addQuotePhotos(_ q: Quote, _ pid: String) {
        photoQuoteId = q.id
        if q.projId != pid { var n = q; n.projId = pid; saveQuote(n) }
        pendingNewProject = false
        pendingProject = pid
        pendingPhotoMode = true
        screen = .moveis
    }
    /// O editor devolve a lista de fotos (as que ficaram depois de tirar e excluir no modo foto).
    func quotePhotosFromMoveis(_ json: String) {
        if let d = json.data(using: .utf8), let o = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any] {
            let names = ((o["photos"] as? [Any]) ?? []).compactMap { $0 as? String }
                .filter { AppModel.quotePhotoNameOk($0) && FileManager.default.fileExists(atPath: quotePhotoFile($0).path) }
            if var q = quotes.first(where: { $0.id == photoQuoteId }) { q.photos = names; saveQuote(q); pendingQuoteId = q.id }
        }
        photoQuoteId = nil
        pendingPhotoMode = false
        screen = .quotes
    }
    /// Tira uma foto do orçamento (o X em cima dela). O arquivo fica no aparelho; só sai da lista do orçamento.
    func removeQuotePhoto(_ q: Quote, _ name: String) { var n = q; n.photos.removeAll { $0 == name }; saveQuote(n) }
    /// Lista das fotos em JSON, pro editor abrir o modo foto já mostrando as que existem.
    func quotePhotosJson() -> String { JsonCodec.string(quotes.first(where: { $0.id == photoQuoteId })?.photos ?? []) }

    /// "Gerar orçamento em PDF" no editor de móveis: cliente, itens com o valor do projeto e observações.
    /// ORC-AMB (Adauto 25/11): o editor manda o orçamento de vários ambientes do cliente; grava (ou atualiza o mesmo) orçamento, com os ambientes.
    func quoteAmbientesFromMoveis(_ o: [String: Any]) {
        let num: (Any?) -> Double = { v in (v as? NSNumber)?.doubleValue ?? Double(String(describing: v ?? "")) ?? 0 }
        let secs = JsonCodec.sectionsFromPayload(o["sections"] as? [Any])   // o mesmo projeto (p.id) nunca entra duas vezes
        let qid = ((o["quoteId"] as? String) ?? "").isEmpty ? nil : o["quoteId"] as? String
        let pid = ((o["pid"] as? String) ?? "").isEmpty ? nil : o["pid"] as? String
        var q: Quote
        if let id = qid, let old = quotes.first(where: { $0.id == id }) { q = old } else {
            q = Quote(); if let id = qid { q.id = id }; q.items = []; q.city = company.city; q.projId = pid
        }
        let cl = (o["client"] as? String) ?? ""; if !cl.isEmpty { q.clientName = cl }
        let city = (o["city"] as? String) ?? ""; if !city.isEmpty { q.city = city }
        q.sections = secs
        let key = (o["clientKey"] as? String) ?? ""; if !key.isEmpty { q.clientKey = key }
        let dp = num(o["discountPct"]); q.discountPct = dp.isFinite ? min(max(dp, 0), 100) : 0
        q.onlyTotal = (o["onlyTotal"] as? NSNumber)?.boolValue ?? false
        if q.projId == nil { q.projId = pid }
        saveQuote(q)
        if (o["open"] as? NSNumber)?.boolValue ?? true {
            pendingQuoteId = q.id
            quotesBackProject = pid
            if let pid { lastProjectId = pid }
            screen = .quotes
        } else { toast = tr("Orçamento salvo no cliente") }
    }
    /// ORC-AMB: o orçamento de vários ambientes deste cliente (o mais recente), em JSON, pro editor reabrir, editar, acrescentar e remover.
    func quoteOfClient(_ key: String) -> String {
        guard let q = quotes.filter({ $0.clientKey == key && !$0.sections.isEmpty }).max(by: { $0.dateMs < $1.dateMs }) else { return "" }
        let a = JsonCodec.quotesToJson([q])
        return String(a.dropFirst().dropLast())
    }
    /// ORC-AMB: "+ Ambientes" na tela de orçamentos: abre o projeto do cliente no editor, já com a lista dos projetos dele.
    var pendingOrcAmb = false
    func addAmbientes(_ q: Quote) {
        let ids = MoveisProjects.list().map { $0.id }
        guard let pid = ([q.projId].compactMap { $0 } + q.sections.map { $0.pid }).first(where: { ids.contains($0) }) else {
            toast = tr("Projeto do cliente não encontrado"); return
        }
        pendingNewProject = false
        pendingProject = pid
        pendingOrcAmb = true
        screen = .moveis
    }

    func quoteFromMoveis(_ json: String) {
        guard let d = json.data(using: .utf8), let o = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any] else {
            toast = tr("Não consegui montar o orçamento."); return
        }
        if (o["kind"] as? String) == "ambientes" { quoteAmbientesFromMoveis(o); return }
        let num: (Any?) -> Double = { v in (v as? NSNumber)?.doubleValue ?? Double(String(describing: v ?? "")) ?? 0 }
        var items: [QuoteItem] = ((o["items"] as? [[String: Any]]) ?? []).map { it in
            QuoteItem(desc: (it["desc"] as? String) ?? "", qty: it["qty"] == nil ? 1 : num(it["qty"]), unit: (it["unit"] as? String) ?? "un", unitValue: num(it["value"]))
        }
        if items.isEmpty { items = [QuoteItem()] }
        let pid = ((o["pid"] as? String) ?? "").isEmpty ? nil : o["pid"] as? String
        var q = Quote()
        q.clientName = (o["client"] as? String) ?? ""
        let city = (o["city"] as? String) ?? ""
        q.city = city.isEmpty ? company.city : city
        q.items = items
        q.notes = (o["notes"] as? String) ?? ""
        q.noteId = pid.flatMap { notesOfProject($0).first }
        // desconto (%) dado no valor do projeto: o PDF mostra o desconto e o valor com desconto
        q.discountPct = min(max(num(o["discountPct"]), 0), 100)
        q.projId = pid
        saveQuote(q)
        pendingQuoteId = q.id
        quotesBackProject = pid
        if let pid { lastProjectId = pid }
        screen = .quotes
    }

    /// Sai da tela de orçamentos: volta pro projeto de móveis de onde veio, ou pra biblioteca.
    func leaveQuotes() {
        let p = quotesBackProject
        quotesBackProject = nil
        if let p { openProject(p) } else { screen = .library }
    }

    func saveQuote(_ q: Quote) {
        if let i = quotes.firstIndex(where: { $0.id == q.id }) { quotes[i] = q } else { quotes.insert(q, at: 0) }
        let l = quotes, s = store
        io.async { s.saveQuotes(l) }
    }

    func deleteQuote(_ id: String) {
        quotes.removeAll { $0.id == id }
        let l = quotes, s = store
        io.async { s.saveQuotes(l) }
    }

    func buildQuotePdf(_ q: Quote) -> URL? {
        if q.includeDrawing { flush() }
        let note = q.includeDrawing ? q.noteId.flatMap { store.loadNote($0) } : nil
        let safe = (q.clientName.isEmpty ? "cliente" : q.clientName).components(separatedBy: CharacterSet.alphanumerics.inverted).filter { !$0.isEmpty }.joined(separator: "_")
        let url = Export.tempURL("Orcamento_\(String(safe.prefix(30))).pdf")
        let fotos = q.photos.compactMap { UIImage(contentsOfFile: quotePhotoFile($0).path) }
        do { try QuotePdf.write(company: company, quote: q, note: note, logo: logo, photos: fotos, to: url); return url }
        catch { toast = tr("Falhou: {0}", error.localizedDescription); return nil }
    }

    /// Ao ir para segundo plano: grava e faz a cópia automática.
    func onBackground() {
        flush()
        io.async { DataBackup.autoBackup() }
    }
}

/// Pedido de nota nova: o tipo ("" nota em branco, "gallery", "camera") e o projeto, se veio de um projeto.
struct NoteAsk: Identifiable {
    let id = UUID()
    var kind: String = ""
    var project: String? = nil
}
