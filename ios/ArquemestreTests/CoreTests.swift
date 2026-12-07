import XCTest
import PDFKit
@testable import Arquemestre

/// Mesmos casos dos testes do Android: o iPhone tem de medir e salvar igual.
final class BoschProtocolTests: XCTestCase {
    private func frame(_ meters: Float, pad: Int = 2) -> [UInt8] {
        var bits = meters.bitPattern.littleEndian
        var payload = withUnsafeBytes(of: &bits) { Array($0) }
        payload += [UInt8](repeating: 0, count: pad)
        return [0xC0, 0x55, UInt8(payload.count)] + payload
    }
    private func hex(_ h: String) -> [UInt8] { h.split(separator: " ").map { UInt8($0, radix: 16)! } }

    func testExtraiMetrosEConverteParaMm() {
        XCTAssertEqual(BoschProtocol.parseMm(frame(2.345)), 2345)
        XCTAssertEqual(BoschProtocol.parseMm(frame(0.05)), 50)
        XCTAssertEqual(BoschProtocol.parseMm(frame(12.0)), 12000)
    }
    func testIgnoraAutosyncEQuadrosCurtos() {
        XCTAssertNil(BoschProtocol.parseMm(BoschProtocol.ENABLE_AUTOSYNC))
        XCTAssertNil(BoschProtocol.parseMm([0xC0, 0x55]))
        XCTAssertNil(BoschProtocol.parseMm([]))
    }
    func testIgnoraQuadroSemC0() { var f = frame(2); f[0] = 0; XCTAssertNil(BoschProtocol.parseMm(f)) }
    func testRejeitaValoresImpossiveis() {
        XCTAssertNil(BoschProtocol.parseMm(frame(.nan)))
        XCTAssertNil(BoschProtocol.parseMm(frame(-3)))
        XCTAssertNil(BoschProtocol.parseMm(frame(5000)))
    }
    func testAutosyncHex() { XCTAssertEqual(BoschProtocol.toHex(BoschProtocol.ENABLE_AUTOSYNC), "C0 55 02 01 00 1A") }
    func testQuadroRealDaComunidade() {
        let v = BoschProtocol.parseMm(hex("c0 55 10 06 08 54 05 6f 81 04 3f 00 00 00 00 00 00 00 00 ec"))
        XCTAssertNotNil(v); XCTAssertEqual(v ?? 0, 518, accuracy: 1)
        XCTAssertNil(BoschProtocol.parseMm(hex("c0 55 10 02 08 54 05 6f 81 04 3f 00 00 00 00 00 00 00 00 ec")))
    }
    func testUUIDs() {
        XCTAssertTrue(BoschProtocol.isBoschService("0000FDE8-0000-1000-8000-00805F9B34FB"))
        XCTAssertTrue(BoschProtocol.isBoschService("FDE8"))
        XCTAssertTrue(BoschProtocol.isBoschService("02a6c0d0-0451-4000-b000-fb3210111989"))
        XCTAssertTrue(BoschProtocol.isBoschCharacteristic("02a6c0d2-0451-4000-b000-fb3210111989"))
        XCTAssertFalse(BoschProtocol.isBoschService("0000180a-0000-1000-8000-00805f9b34fb"))
        XCTAssertTrue(BoschProtocol.nameMatches("GLM 50-27 CG"))
    }
    // TRENA-GLM50C (Adauto 07/12/2026): GLM 50 C / PLR C e medida com qualquer referência da trena
    func testGLM50CServicoECaracteristicaEOsAntigosContinuam() {
        XCTAssertTrue(BoschProtocol.isBoschService("00005301-0000-0041-5253-534f46540000"))
        XCTAssertTrue(BoschProtocol.isBoschCharacteristic("00004301-0000-0041-5253-534F46540000"))
        XCTAssertTrue(BoschProtocol.isBoschService("00005301-0000-0041-4C50-574953450000"))
        XCTAssertTrue(BoschProtocol.isBoschCharacteristic("00005302-0000-0041-4C50-574953450000"))
    }
    func testGLM50CQuadrosReaisDaCaptura() {
        XCTAssertEqual(BoschProtocol.parseMm(hex("c0 55 10 06 08 ba 01 b4 59 11 40 00 00 00 00 00 00 00 00 12")), 2271)
        XCTAssertEqual(BoschProtocol.parseMm(hex("c0 55 10 06 08 bb 01 09 f9 0e 40 00 00 00 00 00 00 00 00 30")), 2234)
        for h in ["c0 55 10 02 09 ba 01 00 00 00 00 00 00 00 00 00 00 00 00 68",
                  "c0 55 10 f2 08 b9 01 00 00 80 3f 00 00 00 00 00 00 00 00 6a",
                  "c0 55 10 0a 08 bc 01 b7 d1 e8 3f 4a 0c 82 3f b7 d1 e8 3f 8a",
                  "c0 55 10 3a 09 b9 01 00 00 00 00 73 46 08 40 00 00 00 00 f8",
                  "c0 55 10 3e 09 b9 01 1b b0 97 40 0f 7a 0e 40 0f 7a 0e 40 c0",
                  "00 10 02 09 b8 01 00 00 00 00 00 00 00 00 00 00 00 00 ce"] {
            XCTAssertNil(BoschProtocol.parseMm(hex(h)), h)
        }
    }
    func testDistanciaSimplesComQualquerReferencia() {
        for b3 in ["04", "05", "06", "07"] {
            XCTAssertEqual(BoschProtocol.parseMm(hex("c0 55 10 \(b3) 08 54 05 6f 81 04 3f 00 00 00 00 00 00 00 00 ec")) ?? 0, 518, accuracy: 1, b3)
        }
        for b3 in ["00", "01", "02", "03", "08", "0b", "0e", "12", "3e", "f2", "fc", "fe", "ff"] {
            XCTAssertNil(BoschProtocol.parseMm(hex("c0 55 10 \(b3) 08 54 05 6f 81 04 3f 00 00 00 00 00 00 00 00 ec")), b3)
        }
    }
}

final class UnitsTests: XCTestCase {
    func testFormatoIgualAoAndroid() {
        XCTAssertEqual(Units.format(2345, .MM), "2345 mm")
        XCTAssertEqual(Units.format(2345, .CM), "234,5 cm")
        XCTAssertEqual(Units.format(10009, .CM), "1000,9 cm")
        XCTAssertEqual(Units.format(2000, .CM), "200,0 cm")
        XCTAssertEqual(Units.typedToMm(1950, .M), 1950, accuracy: 1e-9)
        XCTAssertEqual(Units.typedToMm(195.5, .CM), 1955, accuracy: 1e-9)
        XCTAssertEqual(Units.format(2345, .M), "2,345 m")
        XCTAssertEqual(Units.format(1540, .M), "1,540 m")
        XCTAssertEqual(BoschProtocol.metersToMm(0.5477), 548)
        XCTAssertEqual(Units.format(BoschProtocol.metersToMm(0.5477), .M), "0,548 m")
        XCTAssertEqual(Units.format(BoschProtocol.metersToMm(2.8291), .M), "2,829 m")
        XCTAssertEqual(Units.format(BoschProtocol.metersToMm(1.1418), .M), "1,142 m")
        XCTAssertEqual(Units.format(BoschProtocol.metersToMm(0.802), .MM), "802 mm")
        XCTAssertEqual(Units.format(BoschProtocol.metersToMm(0.5477), .CM), "54,8 cm")
        XCTAssertEqual(Units.format(245.8, .MM), "245,8 mm")
        XCTAssertEqual(Units.format(245.8, .M), "0,246 m")
        XCTAssertEqual(Units.format(547.7, .M), "0,548 m")
    }
    func testLeitura() {
        XCTAssertEqual(Units.parseToMm("2345", .MM), 2345)
        XCTAssertEqual(Units.parseToMm("234,5", .CM)!, 2345, accuracy: 1e-9)
        XCTAssertEqual(Units.parseToMm("2.345 m", .MM)!, 2345, accuracy: 1e-9)
        XCTAssertNil(Units.parseToMm("abc", .MM))
    }
    func testCalc() {
        XCTAssertEqual(Calc.eval("2750−4"), 2746)
        XCTAssertEqual(Calc.eval("(10+5)×2"), 30)
        XCTAssertEqual(Calc.eval("1,5+1,5"), 3)
        XCTAssertNil(Calc.eval("5÷0"))
        XCTAssertEqual(Calc.format(2.5), "2,5")
        XCTAssertEqual(Calc.format(3), "3")
    }
    func testReais() {
        XCTAssertEqual(QuoteMath.brl(1234.5), "R$ 1.234,50")
        var q = Quote(); q.items = [QuoteItem(desc: "x", qty: 2, unit: "un", unitValue: 100)]; q.discountPct = 10
        XCTAssertEqual(QuoteMath.original(q), 200)
        XCTAssertEqual(QuoteMath.finalValue(q), 180)
    }
}

final class JsonCompatTests: XCTestCase {
    /// Nota no formato que o Android grava (inclui um móvel antigo que só o Android edita).
    let androidNote = """
    {"v":2,"id":"n1","name":"Cozinha","folderId":null,"createdMs":1700000000000,"pinned":false,"locked":false,"trash":false,"unit":"M",
     "pages":[{"id":"p1","tpl":"ARAUJO","objs":[
       {"id":"r1","locked":false,"type":"room","photoId":null,"pts":[[100,100],[500,100],[500,400],[100,400]],"closed":true,
        "segs":[{"kind":"WALL","valueMm":3540,"source":"BLUETOOTH","history":[],"hinge":0,"side":1,"slide":false},
                {"kind":"DOOR","valueMm":null,"source":null,"history":[],"hinge":1,"side":-1,"slide":true},
                {"kind":"SINK","valueMm":2000,"source":"MANUAL","history":[{"id":"h","mm":2000,"source":"MANUAL","timeMs":1,"device":null,"rawHex":null}]},
                {"kind":"WALL"}],
        "color":-15658735,"width":2.08,"labelScale":1,"labelAlpha":1,"labelIntensity":1},
       {"id":"d1","locked":true,"type":"dim","photoId":null,"a":[10,20],"b":[30,40],"valueMm":548,"source":"BLUETOOTH","history":[],"color":-14853160,"width":2.08,"labelScale":1.2,"labelAlpha":0.8,"labelIntensity":0.5,"refSize":28.3},
       {"id":"c1","locked":false,"type":"cab","at":[50,600],"name":"Armário base","scaleDen":10,"cab":{"w":800,"h":720,"d":550}},
       {"id":"t1","locked":false,"type":"text","photoId":null,"at":[5,6],"text":"Olá\\nlinha 2","size":18,"color":-16777216}
     ]}]}
    """

    func testLeNotaDoAndroidEGravaIgual() throws {
        let n = try JsonCodec.noteFromJson(androidNote)
        XCTAssertEqual(n.pages[0].objs.count, 4)
        let r = n.pages[0].objs[0].asRoom!
        XCTAssertEqual(r.segs[0].valueMm, 3540)
        XCTAssertEqual(r.segs[1].kind, .DOOR); XCTAssertEqual(r.segs[1].hinge, 1); XCTAssertEqual(r.segs[1].side, -1); XCTAssertTrue(r.segs[1].slide)
        XCTAssertEqual(r.segs[2].source, .MANUAL); XCTAssertEqual(r.segs[2].history.count, 1)
        XCTAssertEqual(r.color, -15658735)
        let d = n.pages[0].objs[1].asDim!
        XCTAssertTrue(d.locked); XCTAssertEqual(d.valueMm, 548); XCTAssertEqual(d.labelAlpha, 0.8, accuracy: 1e-6)
        XCTAssertTrue(n.pages[0].objs[2].isLegacy)
        XCTAssertEqual(n.dimCount(), 5)
        // ida e volta: nada se perde (o móvel do Android volta com os mesmos campos)
        let again = try JsonCodec.noteFromJson(JsonCodec.noteToJson(n))
        XCTAssertEqual(again, n)
        let raw = try JsonCodec.parseObject(JsonCodec.noteToJson(n))
        let objs = ((raw["pages"] as! [[String: Any]])[0]["objs"] as! [[String: Any]])
        let cab = objs[2]
        XCTAssertEqual(cab["type"] as? String, "cab")
        XCTAssertEqual((cab["cab"] as? [String: Any])?["w"] as? Int, 800)
    }

    func testAgendaEOrcamento() throws {
        var a = Appointment(kind: .ENTREGA, title: "Entrega", clientName: "Ana")
        a.remindMin = [0, 60]
        let back = try JsonCodec.agendaFromJson(JsonCodec.agendaToJson([a]))
        XCTAssertEqual(back, [a])
        let q = Quote(clientName: "Ana", items: [QuoteItem(desc: "Cozinha", qty: 1, unit: "un", unitValue: 9800)], discountPct: 5)
        XCTAssertEqual(try JsonCodec.quotesFromJson(JsonCodec.quotesToJson([q])), [q])
        // aditivos e fotos (feitos no Android/Windows) ida e volta sem perder; arquivo antigo abre com as listas vazias
        var qa = q
        qa.addenda = [QuoteAddendum(id: "a1", desc: "Nicho a mais", value: 450, dateMs: 1_700_000_000_000)]
        qa.photos = ["orc-1.jpg"]
        XCTAssertEqual(try JsonCodec.quotesFromJson(JsonCodec.quotesToJson([qa])), [qa])
        XCTAssertEqual(QuoteMath.grandTotal(qa), QuoteMath.finalValue(qa) + 450, accuracy: 0.001)
        let old = #"[{"id":"x1","client":"Maria","city":"","date":1700000000000,"discount":0,"validity":15,"drawing":false,"noteId":null,"notes":"","items":[{"id":"i1","desc":"Cozinha","qty":1,"unit":"un","value":1000}]}]"#
        let o = try JsonCodec.quotesFromJson(old)[0]
        XCTAssertEqual(o.addenda.count, 0)
        XCTAssertEqual(o.photos.count, 0)
    }
}

final class LogicTests: XCTestCase {
    func testQuadradoVira4Paredes() {
        var raw: [Pt] = []
        for i in 0...40 { raw.append(Pt(100 + CGFloat(i) * 10, 100 + CGFloat(i % 2))) }
        for i in 0...30 { raw.append(Pt(500 + CGFloat(i % 2), 100 + CGFloat(i) * 10)) }
        for i in 0...40 { raw.append(Pt(500 - CGFloat(i) * 10, 400)) }
        for i in 0...29 { raw.append(Pt(100, 400 - CGFloat(i) * 10)) }
        let r = Straighten.run(raw)
        XCTAssertNotNil(r)
        XCTAssertTrue(r!.closed)
        XCTAssertEqual(r!.pts.count, 4)
    }

    func testLeituraVaiParaACotaEAvanca() {
        let d1 = DimObj(photoId: nil, a: Pt(0, 0), b: Pt(100, 0), color: 0, width: 2)
        let d2 = DimObj(photoId: nil, a: Pt(0, 50), b: Pt(100, 50), color: 0, width: 2)
        var n = Note(name: "t"); n.pages = [Sheet(objs: [.dim(d1), .dim(d2)])]
        let st = EditorState(n)
        st.select(d1.id)
        XCTAssertNotNil(st.assignReading(Reading(mm: 1234, source: .BLUETOOTH, timeMs: 1)))
        XCTAssertEqual(st.note.pages[0].objs[0].asDim?.valueMm, 1234)
        XCTAssertEqual(st.selectedId, d2.id) // foi para a próxima sem medida
        st.undo()
        XCTAssertNil(st.note.pages[0].objs[0].asDim?.valueMm)
        st.redo()
        XCTAssertEqual(st.note.pages[0].objs[0].asDim?.valueMm, 1234)
    }

    /// Copiar e colar traço: a cópia sai deslocada (não fica escondida em cima da original) e,
    /// se o traço estava preso numa foto que não existe na folha de destino, ele volta pra coordenada da folha.
    func testColarTracoDeslocadoESoltoDaFoto() {
        let ph = PhotoObj(file: "f.jpg", pxW: 1000, pxH: 1000, cx: 300, cy: 300, w: 200, h: 200)
        let onPhoto = StrokeObj(photoId: ph.id, pts: [Pt(0.5, 0.5), Pt(1, 1)], color: 0, width: 2)
        let free = StrokeObj(photoId: nil, pts: [Pt(10, 10), Pt(50, 10)], color: 0, width: 2)
        var n = Note(name: "t"); n.pages = [Sheet(objs: [.photo(ph), .stroke(onPhoto), .stroke(free)]), Sheet()]
        let st = EditorState(n)
        // mesma folha: traço solto sai 24 pro lado
        st.pasteObjs([.stroke(free)], from: st.sheet, off: 24)
        let c1 = st.note.pages[0].objs.last!
        XCTAssertNotEqual(c1.id, free.id)
        if case .stroke(let s1) = c1 { XCTAssertEqual(s1.pts[0].x, 34, accuracy: 0.01); XCTAssertEqual(s1.pts[0].y, 34, accuracy: 0.01) } else { XCTFail("não colou traço") }
        // outra folha sem a foto: o traço da foto vira coordenada da folha (perto do centro da foto, não no canto)
        let src = st.sheet
        st.setPage(1)
        st.pasteObjs([.stroke(onPhoto)], from: src, off: 0)
        guard case .stroke(let s2) = st.note.pages[1].objs.last! else { return XCTFail("não colou na outra folha") }
        XCTAssertNil(s2.photoId)
        XCTAssertEqual(s2.pts[0].x, 300, accuracy: 1)
        XCTAssertEqual(s2.pts[0].y, 300, accuracy: 1)
    }

    func testPortaNoMeioDaParede() {
        let r = RoomObj(photoId: nil, pts: [Pt(0, 0), Pt(400, 0), Pt(400, 300), Pt(0, 300)], closed: true, segs: Array(repeating: Seg(valueMm: 4000), count: 4), color: 0, width: 2)
        var n = Note(name: "t"); n.pages = [Sheet(objs: [.room(r)])]
        let st = EditorState(n)
        st.splitSeg(r.id, 0, .DOOR)
        let rr = st.note.pages[0].objs[0].asRoom!
        XCTAssertEqual(rr.segs.count, 6)
        XCTAssertEqual(rr.segs[1].kind, .DOOR)
        XCTAssertNil(rr.segs[0].valueMm) // cada pedaço é medido de novo
        XCTAssertEqual(st.selectedSeg, 1)
    }

    func testLicencaNaoVoltaComORelogio() {
        let start = Date(timeIntervalSince1970: 1_000_000)
        let seen = start.addingTimeInterval(4 * 86400)
        // relógio voltou para o dia seguinte ao início: vale a maior data já vista
        XCTAssertEqual(LicenseManager.used(start: start, now: start.addingTimeInterval(86400), seen: seen), 4 * 86400)
        XCTAssertEqual(LicenseManager.leftText(29 * 3600), "1 dia e 5 h")
        XCTAssertEqual(LicenseManager.leftText(3 * 3600 + 10), "3 h")
        XCTAssertEqual(LicenseManager.TRIAL_DAYS, 3)
    }
}

final class ZipBackupTests: XCTestCase {
    func testZipIdaEVolta() throws {
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("t.zip")
        let big = Data(String(repeating: "arquemestre ", count: 5000).utf8)
        let z = try ZipWriter(url: url)
        try z.add(name: "a.txt", data: Data("olá".utf8))
        try z.add(name: "dir/big.json", data: big)
        try z.finish()
        let r = try ZipReader(url: url)
        XCTAssertEqual(r.entries.count, 2)
        XCTAssertEqual(try r.read(r.entries[0]), Data("olá".utf8))
        XCTAssertEqual(r.entries[1].method, 8) // comprimido
        XCTAssertEqual(try r.read(r.entries[1]), big)
        XCTAssertEqual(Crc32.of(Data("123456789".utf8)), 0xCBF43926)
    }

    func testRestauraBackupNoFormatoDoAndroid() throws {
        // backup completo: marcador + files/projects/... (igual ao DataBackup do Android)
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("android-backup.zip")
        let z = try ZipWriter(url: url)
        try z.add(name: DataBackup.MARK, data: Data("Arque Measure · backup completo".utf8))
        try z.add(name: "shared_prefs/arque.lic.xml", data: Data("<map/>".utf8))
        try z.add(name: "files/projects/index.json", data: Data(#"{"v":2,"folders":[],"notes":[{"id":"x1","name":"Do Android","folderId":null,"createdMs":1,"pinned":false,"locked":false,"trash":false,"pageCount":1,"dimCount":0}]}"#.utf8))
        try z.add(name: "files/projects/notes/x1.json", data: Data(#"{"v":2,"id":"x1","name":"Do Android","pages":[{"id":"p","tpl":"BLANK","objs":[]}]}"#.utf8))
        try z.add(name: "files/moveis/projects.json", data: Data(#"[{"id":"p1","client":{"nome":"Ana"},"created":1,"updated":2,"current":{"mods":[1,2]}}]"#.utf8))
        try z.finish()
        try DataBackup.restore(from: url)
        let s = Store()
        XCTAssertEqual(s.loadIndex().notes.first?.name, "Do Android")
        XCTAssertEqual(s.loadNote("x1")?.name, "Do Android")
        XCTAssertEqual(MoveisProjects.list().first?.name, "Ana")
        XCTAssertEqual(MoveisProjects.list().first?.mods, 2)
        // e o backup do iPhone tem o mesmo formato
        let out = FileManager.default.temporaryDirectory.appendingPathComponent("ios-backup.zip")
        try DataBackup.fullBackup(to: out)
        let r = try ZipReader(url: out)
        XCTAssertTrue(r.has(DataBackup.MARK))
        XCTAssertTrue(r.has("files/projects/index.json"))
        XCTAssertTrue(r.has("files/moveis/projects.json"))
    }
}

final class DoorTests: XCTestCase {
    func testPortaNumTrechoDaLinha() throws {
        let r = RoomObj(photoId: nil, pts: [Pt(0, 0), Pt(400, 0), Pt(400, 300), Pt(0, 300)], closed: true, segs: Array(repeating: Seg(), count: 4), color: 0, width: 2)
        let host = Geo.nearestLine(Sheet(objs: [.room(r)]), Pt(150, 8), 20)
        XCTAssertNotNil(host)
        XCTAssertEqual(Geo.projectOnSegment(Pt(150, 8), host!.0, host!.1), Pt(150, 0))
        let d = DoorObj(a: Pt(100, 0), b: Pt(180, 0))
        var n = Note(name: "t"); n.pages = [Sheet(objs: [.room(r), .door(d)])]
        let st = EditorState(n)
        st.select(d.id)
        st.setDoor(d.id, hinge: 1, side: -1)
        st.assignReading(Reading(mm: 820, source: .BLUETOOTH, timeMs: 1))
        let got = st.sheet.obj(d.id)!.asDoor!
        XCTAssertEqual(got.hinge, 1); XCTAssertEqual(got.side, -1); XCTAssertEqual(got.valueMm, 820)
        XCTAssertEqual(st.sheet.obj(r.id)?.asRoom?.segs.count, 4) // a parede continua inteira
        XCTAssertEqual(try JsonCodec.noteFromJson(JsonCodec.noteToJson(st.note)), st.note)
    }
}

/// Plano de corte enviado pelo WhatsApp: o código sai do link do convite e o projeto recebido aparece na biblioteca.
final class CutLinkTests: XCTestCase {
    func testCodigoDoLinkDoConvite() {
        let code = "zq1W_-abc9XYZ"
        XCTAssertEqual(AppModel.cutCode(from: AppModel.cutURL + code), code)
        XCTAssertEqual(AppModel.cutCode(from: "  " + AppModel.cutURL + code + "\n"), code)
        XCTAssertEqual(AppModel.cutCode(from: "arquemestre://corte?d=" + code), code)
        XCTAssertEqual(AppModel.cutCode(from: AppModel.cutPrefix + code), code)
        XCTAssertEqual(AppModel.cutCode(from: AppModel.cutURL + code + "&x=1"), code)
        XCTAssertNil(AppModel.cutCode(from: "https://exemplo.com/qualquer"))
        XCTAssertNil(AppModel.cutCode(from: AppModel.cutURL + "abc"))
        XCTAssertNil(AppModel.cutCode(from: "texto qualquer copiado"))
    }

    /// Excluir projeto pela biblioteca manda pra lixeira (moveis/trash.json): não apaga de vez.
    func testExcluirProjetoVaiPraLixeira() throws {
        try FileManager.default.createDirectory(at: AppPaths.moveis, withIntermediateDirectories: true)
        let trash = AppPaths.moveis.appendingPathComponent("trash.json")
        let bak = try? Data(contentsOf: MoveisProjects.file), bakT = try? Data(contentsOf: trash)
        defer {
            if let b = bak { try? b.write(to: MoveisProjects.file) } else { try? FileManager.default.removeItem(at: MoveisProjects.file) }
            if let b = bakT { try? b.write(to: trash) } else { try? FileManager.default.removeItem(at: trash) }
        }
        try? FileManager.default.removeItem(at: trash)
        try Data(#"[{"id":"k1","client":{"nome":"Cozinha João"},"created":1,"updated":5,"current":{"mods":[1,2,3]}},{"id":"s2","client":{"nome":"Sala"},"created":1,"updated":2,"current":{"mods":[1]}}]"#.utf8).write(to: MoveisProjects.file)
        MoveisProjects.delete("k1")
        XCTAssertEqual(MoveisProjects.list().map { $0.id }, ["s2"], "saiu da lista")
        let t = (try JSONSerialization.jsonObject(with: Data(contentsOf: trash))) as? [[String: Any]]
        XCTAssertEqual(t?.count, 1, "foi pra lixeira")
        let p = t?.first?["p"] as? [String: Any]
        XCTAssertEqual(p?["id"] as? String, "k1")
        XCTAssertEqual(((p?["current"] as? [String: Any])?["mods"] as? [Any])?.count, 3, "com os móveis dentro")
        MoveisProjects.delete("nao-existe")
        XCTAssertEqual(((try? JSONSerialization.jsonObject(with: Data(contentsOf: trash))) as? [[String: Any]])?.count, 1, "excluir o que não existe não mexe na lixeira")
    }

    func testProjetoRecebidoNaBiblioteca() throws {
        try FileManager.default.createDirectory(at: AppPaths.moveis, withIntermediateDirectories: true)
        let bak = try? Data(contentsOf: MoveisProjects.file)
        defer { if let b = bak { try? b.write(to: MoveisProjects.file) } else { try? FileManager.default.removeItem(at: MoveisProjects.file) } }
        try Data(#"[{"id":"cX1","client":{"nome":"Carlos"},"titulo":"Cozinha","created":1,"updated":5,"corte":{"fr":"Marcenaria Teste","at":1},"current":{"mods":[1,2,3]}},{"id":"p2","client":{"nome":"Ana"},"created":1,"updated":2,"current":{"mods":[1]}}]"#.utf8).write(to: MoveisProjects.file)
        let l = MoveisProjects.list()
        XCTAssertEqual(l.count, 2)
        XCTAssertEqual(l.first?.corte, true)
        XCTAssertEqual(l.first?.from, "Marcenaria Teste")
        XCTAssertEqual(l.first?.mods, 3)
        XCTAssertEqual(l.last?.corte, false)
    }
}

/// Biblioteca em ordem alfabética: sem diferença de maiúscula/acento e número na ordem certa.
final class LibraryOrderTests: XCTestCase {
    func testOrdemAlfabetica() {
        let nomes = ["natalia iturama", "Gabrielle belline", "cintia iturama", "Nota 10", "Janette", "Nota 2", "Ângela", "Projeto 29/10"]
        XCTAssertEqual(nomes.sorted(by: nameLess), ["Ângela", "cintia iturama", "Gabrielle belline", "Janette", "natalia iturama", "Nota 2", "Nota 10", "Projeto 29/10"])
    }
}

/// Projeto muda de pasta junto com a nota do cliente (campo "pasta" no projects.json, sem perder o resto do projeto).
final class ProjectFolderTests: XCTestCase {
    func testPastaDoProjetoGravaSemMexerNoResto() throws {
        let root = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        let originalBase = AppPaths.base
        AppPaths.base = root.appendingPathComponent("app")
        defer { AppPaths.base = originalBase; try? FileManager.default.removeItem(at: root) }
        let json = #"[{"id":"p1","client":{"nome":"cintia iturama"},"status":"prod","updated":111,"current":{"mods":[{},{}]}},{"id":"p2","client":{"nome":"Gabrielle"},"updated":222}]"#
        try Data(json.utf8).write(to: MoveisProjects.file)
        var l = MoveisProjects.list()
        XCTAssertFalse(l.first { $0.id == "p1" }!.folderSet, "projeto antigo: segue a pasta da nota")
        MoveisProjects.setFolder(["p1"], "f1")
        l = MoveisProjects.list()
        let p1 = try XCTUnwrap(l.first { $0.id == "p1" }), p2 = try XCTUnwrap(l.first { $0.id == "p2" })
        XCTAssertEqual(p1.folder, "f1"); XCTAssertTrue(p1.folderSet)
        XCTAssertEqual(p1.status, "prod"); XCTAssertEqual(p1.mods, 2); XCTAssertEqual(p1.updated, 111, "mudar de pasta não muda a data do projeto")
        XCTAssertNil(p2.folder); XCTAssertFalse(p2.folderSet, "o outro projeto não muda")
        MoveisProjects.setFolder(["p1"], nil)
        let p1b = try XCTUnwrap(MoveisProjects.list().first { $0.id == "p1" })
        XCTAssertNil(p1b.folder); XCTAssertTrue(p1b.folderSet, "tirado da pasta fica fora das pastas")
    }
}

/// Feriados e datas comemorativas da agenda (mesmos casos do HolidaysTest do Android).
final class HolidaysTests: XCTestCase {
    private func date(_ y: Int, _ name: String) -> [String] {
        Holidays.of(y).filter { $0.name == name }.map { String(format: "%02d/%02d", $0.day, $0.month) }
    }
    func testPascoaEOsQueDependemDela() {
        XCTAssertTrue(Holidays.easter(2026) == (4, 5))
        XCTAssertTrue(Holidays.easter(2027) == (3, 28))
        XCTAssertEqual(date(2026, "Sexta-feira Santa"), ["03/04"])
        XCTAssertEqual(date(2027, "Carnaval"), ["08/02", "09/02"])
        XCTAssertEqual(date(2027, "Quarta-feira de Cinzas"), ["10/02"])
        XCTAssertEqual(date(2027, "Corpus Christi"), ["27/05"])
        XCTAssertEqual(date(2026, "Corpus Christi"), ["04/06"])
    }
    func testOsDezFeriadosNacionaisDe2027() {
        let f = Holidays.of(2027).filter { $0.kind == .feriado }.map { String(format: "%02d/%02d", $0.day, $0.month) }
        XCTAssertEqual(f, ["01/01", "26/03", "21/04", "01/05", "07/09", "12/10", "02/11", "15/11", "20/11", "25/12"])
    }
    func testMaesEPaisNoSegundoDomingo() {
        XCTAssertEqual(date(2026, "Dia das Mães"), ["10/05"])
        XCTAssertEqual(date(2026, "Dia dos Pais"), ["09/08"])
        XCTAssertEqual(date(2027, "Dia das Mães"), ["09/05"])
    }
    func testNovembroEFiltroDasComemorativas() {
        let nov = Holidays.of(2026).filter { $0.month == 11 && $0.kind == .feriado }.map { "\($0.day) \($0.name)" }
        XCTAssertEqual(nov, ["2 Finados", "15 Proclamação da República", "20 Dia da Consciência Negra"])
        XCTAssertEqual(Holidays.on(2023, 11, 20).first?.kind, .comemorativa)
        XCTAssertEqual(Holidays.on(2026, 10, 12).count, 2)
        XCTAssertEqual(Holidays.on(2026, 10, 12, comemorativas: false).map { $0.name }, ["Nossa Senhora Aparecida"])
        XCTAssertTrue(Holidays.on(2026, 6, 12, comemorativas: false).isEmpty)
    }
}

/// Pedra: mesmos casos do StoneFitTest do Android.
final class StoneFitTests: XCTestCase {
    private let pts = [Pt(0, 0), Pt(500, 0), Pt(500, 120), Pt(200, 120), Pt(200, 400), Pt(0, 400)]
    private func lens(_ p: [Pt]) -> [Double] { p.indices.map { k in let a = p[k], b = p[(k + 1) % p.count]; return Double(hypot(b.x - a.x, b.y - a.y)) } }

    func testLadosFicamProporcionaisAsMedidas() {
        let mm: [Double?] = [3600, 605, 2951, 1273, 649, 1878]
        let r = StoneFit.fit(pts, closed: true, mm: mm)!
        let l = lens(r), k0 = l[0] / 3600
        for i in l.indices { XCTAssertEqual(l[i] / mm[i]! / k0, 1, accuracy: 0.002, "lado \(i)") }
    }
    func testLadoQueFaltaFechaAPedraEConfereAMedida() {
        let mm: [Double?] = [3600, 605, 2951, nil, 649, 1878]
        let l = lens(StoneFit.fit(pts, closed: true, mm: mm)!)
        XCTAssertEqual(l[3] / (l[0] / 3600), 1273, accuracy: 1)
        let c = StoneFit.check(pts, closed: true, mm: mm)
        XCTAssertEqual(c.derived[3] ?? 0, 1273, accuracy: 0.01)
        XCTAssertEqual(c.missing, 1)
    }
    func testMedidasQueNaoFechamAvisam() {
        let c = StoneFit.check(pts, closed: true, mm: [3611, 605, 2951, 1272, 649, 1878])
        XCTAssertEqual(c.gapX ?? -1, 11, accuracy: 0.01)
        XCTAssertEqual(c.gapY ?? -1, 1, accuracy: 0.01)
    }
    func testSemMedidaNaoMexe() { XCTAssertNil(StoneFit.fit(pts, closed: true, mm: [nil, nil, nil, nil, nil, nil])) }
}

/// PDF do orçamento no layout novo: só o que existe no orçamento entra (nada inventado), igual ao Android e ao Windows.
final class QuotePdfTests: XCTestCase {
    private let notas = "Material: MDF 15 mm · caixa Branco · por fora Canela · fundo 6 mm · puxador cava usinada · dobradiças com amortecimento · corrediças telescópicas.\n" +
        "Móveis do projeto (4) · largura × altura × profundidade:\nParede do fundo:\n• 1 × Aéreo · 1640 × 320 × 275 mm · 3 portas\n• 2 × Balcão · 800 × 870 × 550 mm · 2 portas\n" +
        "Parede da esquerda:\n• 1 × Torre · 600 × 2200 × 580 mm · 2 portas, forno\nCores do projeto: Canela · Branco\n" +
        "Entrega em 30 dias depois da medição final.\n• Instalação incluída"
    private let empresa = Company(name: "Arque Planejados", cnpj: "67.605.644/0001-84", address: "Avenida Rio de Janeiro, 2981", city: "Frutal/MG", phone: "34 99644-5518")

    func testLinhasDoEditorViramDetalhesEOQueAPessoaDigitouFicaEmObservacoes() {
        let p = QuotePdf.parseNotes(notas)
        XCTAssertEqual(p.rows.map { $0.label }, ["Material", "Móveis do projeto", "Cores do projeto"])
        XCTAssertEqual(p.rows[0].lines.count, 1)
        XCTAssertEqual(p.rows[1].lines, ["(4) · largura × altura × profundidade:", "Parede do fundo:", "• 1 × Aéreo · 1640 × 320 × 275 mm · 3 portas", "• 2 × Balcão · 800 × 870 × 550 mm · 2 portas",
                                         "Parede da esquerda:", "• 1 × Torre · 600 × 2200 × 580 mm · 2 portas, forno"])
        XCTAssertEqual(p.rows[2].lines, ["Canela · Branco"])
        XCTAssertEqual(p.free, ["Entrega em 30 dias depois da medição final.", "• Instalação incluída"])
        XCTAssertEqual(QuotePdf.specParts(p.rows), ["MDF 15 mm", "Caixa Branco", "Por fora Canela", "Fundo 6 mm", "Puxador cava usinada", "Dobradiças com amortecimento", "Corrediças telescópicas"])
        // texto digitado nunca vira detalhe nem especificação
        let d = QuotePdf.parseNotes("Pagamento: 3 vezes, sem juros.\nFrete por conta do cliente\n• 2 × por semana eu passo na obra\nObs: medir de novo")
        XCTAssertTrue(d.rows.isEmpty)
        XCTAssertEqual(d.free, ["Pagamento: 3 vezes, sem juros.", "Frete por conta do cliente", "• 2 × por semana eu passo na obra", "Obs: medir de novo"])
        XCTAssertTrue(QuotePdf.specParts(d.rows).isEmpty)
        let v = QuotePdf.parseNotes("")
        XCTAssertTrue(v.rows.isEmpty); XCTAssertTrue(v.free.isEmpty)
    }

    func testTodaFotoEntraNumaLinhaSemSumirNemRepetir() {
        for n in 0...40 {
            let g = QuotePdf.photoGroups(n)
            XCTAssertEqual(g.reduce(0, +), n)
            XCTAssertTrue(g.allSatisfy { $0 >= 1 && $0 <= 3 })
        }
        XCTAssertEqual(QuotePdf.photoGroups(5), [2, 3])
        XCTAssertEqual(QuotePdf.photoGroups(7), [2, 2, 3])
    }

    private func foto(_ w: CGFloat, _ h: CGFloat) -> UIImage {
        let f = UIGraphicsImageRendererFormat()
        f.scale = 1
        return UIGraphicsImageRenderer(size: CGSize(width: w, height: h), format: f).image { c in
            UIColor(white: 0.9, alpha: 1).setFill(); c.fill(CGRect(x: 0, y: 0, width: w, height: h))
            UIColor.brown.setFill(); c.fill(CGRect(x: w * 0.2, y: h * 0.3, width: w * 0.6, height: h * 0.5))
        }
    }

    private func gerar(_ c: Company, _ q: Quote, _ fotos: [UIImage], _ nome: String) throws -> PDFDocument {
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("orcamento-\(nome).pdf")
        try QuotePdf.write(company: c, quote: q, note: nil, logo: nil, photos: fotos, to: url)
        return try XCTUnwrap(PDFDocument(url: url))
    }

    /// Guarda as páginas do PDF como imagem na pasta de resultados do CI (ios/build/orcamento), pra conferir o desenho de olho.
    private func guardar(_ d: PDFDocument, _ nome: String, file: String = #filePath) {
        let dir = URL(fileURLWithPath: file).deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("build/orcamento", isDirectory: true)
        guard (try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)) != nil else { return }
        for i in 0..<min(d.pageCount, 7) {
            guard let pg = d.page(at: i) else { continue }
            let img = pg.thumbnail(of: CGSize(width: 893, height: 1263), for: .mediaBox)
            try? img.jpegData(compressionQuality: 0.8)?.write(to: dir.appendingPathComponent("\(nome)-\(i + 1).jpg"))
        }
    }

    /// Texto do PDF sem espaços nem quebras (a extração do PDF pode quebrar a linha em qualquer lugar).
    private func texto(_ d: PDFDocument) -> String { (d.string ?? "").filter { !$0.isWhitespace } }
    private func tem(_ t: String, _ s: String) -> Bool { t.contains(s.filter { !$0.isWhitespace }) }

    func testOrcamentoSimplesSaiNumaFolhaSoComOQueExiste() throws {
        var q = Quote(clientName: "Alexandre Lanche", city: "Frutal", items: [QuoteItem(desc: "Cozinha · Módulos de cima (aéreos) · 1 módulo", qty: 1, unit: "un", unitValue: 3360.28)], discountPct: 5)
        q.dateMs = 1_794_528_000_000
        let d = try gerar(empresa, q, [], "simples")
        guardar(d, "simples")
        XCTAssertEqual(d.pageCount, 1)
        XCTAssertEqual(d.page(at: 0)?.bounds(for: .mediaBox).width ?? 0, 595, accuracy: 0.5)
        let t = texto(d)
        for s in ["ARQUE PLANEJADOS", "CNPJ 67.605.644/0001-84", "34 99644-5518", "Avenida Rio de Janeiro, 2981", "Frutal/MG", "ORÇAMENTO", "CLIENTE", "Alexandre Lanche", "CIDADE",
                  "DESCRIÇÃO", "SUBTOTAL", "Módulos de cima (aéreos)", "1 módulo", "R$ 3.360,28", "Valor original", "Desconto (5%)", "R$ 168,01", "VALOR COM DESCONTO", "R$ 3.192,27",
                  "DETALHES DA PROPOSTA", "Validade da proposta:", "15 dias (até"] {
            XCTAssertTrue(tem(t, s), "falta no PDF: \(s)")
        }
        // nada inventado: sem número de orçamento e sem seção que o orçamento não tem
        for s in ["Nº", "FOTOS DO PROJETO", "ESPECIFICAÇÕES TÉCNICAS", "OBSERVAÇÕES", "ADITIVOS", "Material:", "Padrão de fabricação"] {
            XCTAssertFalse(tem(t, s), "sobrando no PDF: \(s)")
        }
        // orçamento em branco também sai, numa folha
        let v = try gerar(Company(), Quote(), [], "vazio")
        XCTAssertEqual(v.pageCount, 1)
        XCTAssertTrue(tem(texto(v), "MINHA EMPRESA"))
    }

    func testOrcamentoCheioPassaPraOutrasFolhasSemPerderNada() throws {
        var q = Quote(clientName: "Alexandre Lanche", city: "Frutal",
                      items: (1...30).map { QuoteItem(desc: "Item \($0) do orçamento, com descrição comprida pra quebrar a linha no meio da tabela de itens", qty: 1, unit: "un", unitValue: 100 * Double($0)) },
                      discountPct: 5)
        q.notes = notas
        q.addenda = [QuoteAddendum(id: "a1", desc: "Prateleira a mais no aéreo", value: 250, dateMs: 1_794_700_800_000)]
        let d = try gerar(empresa, q, (0..<7).map { _ in foto(860, 1386) }, "cheio")
        guardar(d, "cheio")
        let n = d.pageCount
        XCTAssertTrue(n >= 3 && n <= 7, "orçamento cheio em várias folhas (\(n))")
        let t = texto(d)
        for i in 1...30 { XCTAssertTrue(tem(t, "Item \(i) do orçamento,"), "falta o item \(i)") }
        for s in ["ADITIVOS", "Prateleira a mais no aéreo", "R$ 250,00", "Total dos aditivos", "TOTAL COM ADITIVOS",
                  "DETALHES DA PROPOSTA", "Material:", "Móveis do projeto:", "Balcão", "2 portas, forno", "Parede da esquerda:", "Cores do projeto:", "Canela",
                  "FOTOS DO PROJETO", "(CONTINUAÇÃO)", "ESPECIFICAÇÕES TÉCNICAS", "MDF 15 mm", "Caixa Branco", "Corrediças telescópicas",
                  "OBSERVAÇÕES", "Entrega em 30 dias depois da medição final.", "Instalação incluída", "1/\(n)", "\(n)/\(n)"] {
            XCTAssertTrue(tem(t, s), "falta no PDF: \(s)")
        }
        XCTAssertFalse(tem(t, "Nº"))
        // fotos deitadas (tablet/computador): 3 cabem numa linha e o orçamento fecha em duas folhas
        var s3 = Quote(clientName: "Ana", city: "Frutal", items: [QuoteItem(desc: "Cozinha", qty: 1, unit: "un", unitValue: 9800)], discountPct: 0)
        s3.notes = notas
        let d3 = try gerar(empresa, s3, (0..<3).map { _ in foto(1180, 697) }, "fotos3")
        guardar(d3, "fotos3")
        XCTAssertTrue(d3.pageCount >= 1 && d3.pageCount <= 2)
        XCTAssertTrue(tem(texto(d3), "FOTOS DO PROJETO"))
        XCTAssertTrue(tem(texto(d3), "TOTAL"))
        XCTAssertFalse(tem(texto(d3), "VALOR COM DESCONTO"))
    }

    func testFotosDoProjetoNoOrcamentoIgualAoAndroid() throws {
        // o projeto ligado ao orçamento vai e volta na gravação com o mesmo nome de campo do Android ("pid")
        var q = Quote(clientName: "Ana", items: [QuoteItem(desc: "Cozinha", qty: 1, unit: "un", unitValue: 9800)])
        q.projId = "p123"
        q.photos = ["orcfoto_p123_1700000000000.jpg"]
        let json = JsonCodec.quotesToJson([q])
        XCTAssertTrue(json.contains("\"pid\""))
        XCTAssertEqual(try JsonCodec.quotesFromJson(json), [q])
        // só entra na lista foto gravada pelo modo foto do editor
        XCTAssertTrue(AppModel.quotePhotoNameOk("orcfoto_p123_1700000000000.jpg"))
        XCTAssertTrue(AppModel.quotePhotoNameOk("orcfoto_p1_1700000000000g2.jpg"))
        for ruim in ["orcfoto_.jpg", "foto.jpg", "orcfoto_a/b.jpg", "orcfoto_abc.png", "../orcfoto_a.jpg", "orcfoto_a b.jpg"] {
            XCTAssertFalse(AppModel.quotePhotoNameOk(ruim), ruim)
        }
    }

    // ORC-AMB (Adauto 25/11): orçamento de vários ambientes. Mesmos números do Android/Windows (QuoteAmbientesTest) e do editor
    // (testOrcamentoAmbientes…): tela = PDF ao centavo. Ordem do desconto: individual → subtotal → geral. Custo interno nunca no PDF.
    private func secAmb(_ pid: String, _ title: String, _ sug: Double, manual: Double? = nil, d: Double = 0) -> QuoteSection {
        QuoteSection(id: "s-\(pid)", pid: pid, title: title, desc: "Móveis de \(title)", finish: "MDF 15 mm · caixa Branco",
                     mat: 4321.09, labor: 1234.56, sug: sug, manual: manual, discountPct: d, at: 1_764_000_000_000)
    }
    private var qAmb: Quote {
        var q = Quote(id: "orc1", clientName: "Cliente Ambientes", city: "Frutal", items: [], discountPct: 5)
        q.dateMs = 1_794_528_000_000
        q.clientKey = "cliente ambientes"
        q.sections = [secAmb("p1", "Cozinha", 1112.04), secAmb("p2", "Quarto", 3064.51, manual: 9000), secAmb("p3", "Sala", 830.55, d: 10)]
        return q
    }

    func testOrcamentoAmbientesDescontoIndividualSubtotalGeralAoCentavo() {
        let q = qAmb
        XCTAssertEqual(QuoteMath.sectionFinal(q.sections[0]), 1112.04)
        XCTAssertEqual(QuoteMath.sectionFinal(q.sections[1]), 9000)
        XCTAssertEqual(QuoteMath.sectionDiscount(q.sections[2]), 83.06)
        XCTAssertEqual(QuoteMath.sectionFinal(q.sections[2]), 747.49)
        XCTAssertEqual(QuoteMath.original(q), 10859.53)
        XCTAssertEqual(QuoteMath.sectionsDiscount(q), 83.06)
        XCTAssertEqual(QuoteMath.discountValue(q), 542.98)
        XCTAssertEqual(QuoteMath.finalValue(q), 10316.55)
        XCTAssertEqual(QuoteMath.grandTotal(q), 10316.55)
    }

    func testOrcamentoAmbientesTextosDoPdfSoTotalESemCusto() {
        let a = QuotePdf.ambSections(qAmb)
        XCTAssertEqual(a.map { $0.title }, ["1. Cozinha", "2. Quarto", "3. Sala"])
        XCTAssertEqual(a[0].values, ["R$ 1.112,04"])
        XCTAssertEqual(a[2].values, ["R$ 830,55", "Desconto (10%) − R$ 83,06", "R$ 747,49"])
        let (rows, total) = QuotePdf.ambTotalRows(qAmb)
        XCTAssertEqual(rows.map { $0.0 }, ["Soma dos ambientes", "Descontos dos ambientes", "Subtotal", "Desconto geral (5%)"])
        XCTAssertEqual(rows.map { $0.1 }, ["R$ 10.942,59", "− R$ 83,06", "R$ 10.859,53", "− R$ 542,98"])
        XCTAssertEqual(total, "R$ 10.316,55")
        var t = qAmb; t.onlyTotal = true
        XCTAssertTrue(QuotePdf.ambSections(t).allSatisfy { $0.values.isEmpty && !$0.desc.isEmpty })
        XCTAssertTrue(QuotePdf.ambTotalRows(t).0.isEmpty)
        XCTAssertEqual(QuotePdf.ambTotalRows(t).1, "R$ 10.316,55")
    }

    func testOrcamentoAmbientesPdfPorAmbienteESoTotal() throws {
        let d = try gerar(empresa, qAmb, [], "ambientes")
        guardar(d, "ambientes")
        let t = texto(d)
        for s in ["Cliente Ambientes", "1. Cozinha", "2. Quarto", "3. Sala", "Móveis de Cozinha", "Acabamentos: MDF 15 mm · caixa Branco",
                  "R$ 1.112,04", "R$ 9.000,00", "R$ 747,49", "Desconto (10%)", "Soma dos ambientes", "Descontos dos ambientes", "Subtotal",
                  "R$ 10.859,53", "Desconto geral (5%)", "R$ 542,98", "TOTAL", "R$ 10.316,55"] {
            XCTAssertTrue(tem(t, s), "falta no PDF: \(s)")
        }
        for s in [QuoteMath.brl(4321.09), QuoteMath.brl(1234.56), "Mão de obra", "DESCRIÇÃO"] { XCTAssertFalse(tem(t, s), "sobrando no PDF: \(s)") }
        var o = qAmb; o.onlyTotal = true
        let d2 = try gerar(empresa, o, [], "ambientes-so-total")
        guardar(d2, "ambientes-so-total")
        let t2 = texto(d2)
        for s in ["1. Cozinha", "2. Quarto", "3. Sala", "Móveis de Sala", "TOTAL", "R$ 10.316,55"] { XCTAssertTrue(tem(t2, s), "falta no PDF só total: \(s)") }
        for s in ["R$ 1.112,04", "R$ 9.000,00", "R$ 747,49", "Subtotal", QuoteMath.brl(4321.09)] { XCTAssertFalse(tem(t2, s), "sobrando no PDF só total: \(s)") }
    }

    func testOrcamentoAmbientesSemRepetirSalvaReabreEOAntigoSaiIgual() throws {
        let arr: [Any] = [secAmb("p1", "Cozinha", 100), secAmb("p2", "Quarto", 200), secAmb("p1", "Cozinha de novo", 300)].map { JsonCodec.sectionToJ($0) }
        let s = JsonCodec.sectionsFromPayload(arr)
        XCTAssertEqual(s.map { $0.pid }, ["p1", "p2"])
        XCTAssertEqual(s[0].title, "Cozinha")
        var t = qAmb; t.id = "orc2"; t.onlyTotal = true
        let back = try JsonCodec.quotesFromJson(JsonCodec.quotesToJson([qAmb, t]))
        XCTAssertEqual(back[0], qAmb)
        XCTAssertTrue(back[1].onlyTotal)
        // orçamento antigo (sem ambientes): abre, calcula e grava com as mesmas chaves de antes
        let old = #"[{"id":"x1","client":"Maria","city":"","date":1700000000000,"discount":10,"validity":15,"drawing":false,"noteId":null,"notes":"","items":[{"id":"i1","desc":"Cozinha","qty":2,"unit":"un","value":1500.5},{"id":"i2","desc":"Aéreo","qty":3,"unit":"un","value":100}],"addenda":[],"photos":[],"pid":null}]"#
        let o = try JsonCodec.quotesFromJson(old)[0]
        XCTAssertTrue(o.sections.isEmpty)
        XCTAssertNil(o.clientKey)
        XCTAssertFalse(o.onlyTotal)
        XCTAssertEqual(QuoteMath.original(o), 3301)
        XCTAssertEqual(QuoteMath.finalValue(o), 2970.9)
        let j = try JsonCodec.parseArray(JsonCodec.quotesToJson([o]))[0] as? [String: Any]
        XCTAssertEqual(Set(j?.keys.map { $0 } ?? []), ["id", "client", "city", "date", "discount", "validity", "drawing", "noteId", "notes", "items", "addenda", "photos", "pid"])
    }

    // DESC-CENTAVO (Adauto 25/11): uma regra só pro desconto (a do QuoteMath); a tela do editor usa a mesma. Varredura R$ 0,01..1.000,00 × 1..50%:
    // a soma dos valores finais em centavos é a mesma no editor (bateria), no Android/Windows (JVM) e aqui
    func testDescontoUmaRegraSoVarreduraIgualAoEditorEAoAndroid() {
        let q = Quote(items: [QuoteItem(qty: 1, unitValue: 830.55)], discountPct: 10)
        XCTAssertEqual(QuoteMath.finalValue(q), 747.49)
        XCTAssertEqual(QuoteMath.discountValue(q), 83.06)
        var soma: Int64 = 0
        var n = 0
        var s = QuoteSection()
        for c in 1...100_000 {
            s.sug = Double(c) / 100
            for d in 1...50 {
                s.discountPct = Double(d)
                soma += Int64((QuoteMath.sectionFinal(s) * 100).rounded())
                n += 1
            }
        }
        XCTAssertEqual(n, 5_000_000)
        XCTAssertEqual(soma, 186_251_793_425)
        for c in [1, 7, 99, 83055, 99999, 100000] { for d in [1, 5, 10, 33, 50] {
            let v = Double(c) / 100
            XCTAssertEqual(QuoteMath.sectionFinal(QuoteSection(sug: v, discountPct: Double(d))), QuoteMath.finalValue(Quote(items: [QuoteItem(qty: 1, unitValue: v)], discountPct: Double(d))))
        } }
    }
}

/// UNIDADE (Adauto 25/11): unidade de tela mm/cm dos Ajustes. Mesmos casos do UnitsTest do Android e do Windows.
/// Internamente tudo em mm; só muda o que aparece e a leitura do digitado.
final class UnitPrefTests: XCTestCase {
    func testCmMostraOMmExatoSemInventarFracao() {
        XCTAssertEqual(UnitPref.show(695, .CM), "69,5")
        XCTAssertEqual(UnitPref.show(15, .CM), "1,5")
        XCTAssertEqual(UnitPref.show(35, .CM), "3,5")
        XCTAssertEqual(UnitPref.show(690, .CM), "69")
        XCTAssertEqual(UnitPref.show(5, .CM), "0,5")
        XCTAssertEqual(UnitPref.show(0, .CM), "0")
        XCTAssertEqual(UnitPref.show(695, .MM), "695")
        XCTAssertEqual(UnitPref.show(Decimal(string: "634.5")!, .CM), "63,45")
    }

    func testCmLeVirgulaOuPontoEGravaMm() {
        XCTAssertEqual(UnitPref.read("69,5", .CM), Decimal(695))
        XCTAssertEqual(UnitPref.read("69.5", .CM), Decimal(695))
        XCTAssertEqual(UnitPref.read("1,5", .CM), Decimal(15))
        XCTAssertEqual(UnitPref.read(" 3.5 ", .CM), Decimal(35))
        XCTAssertEqual(UnitPref.read("60", .CM), Decimal(600))
        XCTAssertEqual(UnitPref.read("695", .MM), Decimal(695))
        XCTAssertNil(UnitPref.read("abc", .CM))
        XCTAssertNil(UnitPref.read("", .CM))
        XCTAssertNil(UnitPref.read("6,9,5", .CM))
    }

    func testIdaEVoltaSemPerdaEAlternar20VezesNaoMudaNada() {
        for mm in 0...100000 {
            let cm = UnitPref.show(mm, .CM)
            XCTAssertEqual(UnitPref.read(cm, .CM), Decimal(mm), "mm \(mm)")
            XCTAssertEqual(UnitPref.read(cm.replacingOccurrences(of: ",", with: "."), .CM), Decimal(mm), "mm \(mm)")
        }
        var v = Decimal(2750)
        for _ in 0..<20 { v = UnitPref.read(UnitPref.show(v, .CM), .CM)!; v = UnitPref.read(UnitPref.show(v, .MM), .MM)! }
        XCTAssertEqual(v, Decimal(2750))
    }

    func testPreferenciaSalvaMesmoFormatoESemEscolhaFicaComoAntes() {
        XCTAssertEqual(UnitPref.json(.CM), "{\"v\":1,\"unidade\":\"cm\"}")
        XCTAssertEqual(UnitPref.parse(UnitPref.json(.CM)), .CM)
        XCTAssertEqual(UnitPref.parse(UnitPref.json(.MM)), .MM)
        XCTAssertNil(UnitPref.parse(nil))
        XCTAssertNil(UnitPref.parse(""))
        XCTAssertNil(UnitPref.parse("{lixo"))
        // sem escolha = mm em tudo, inclusive a nota nova (decisão do Adauto 25/11; antes nascia em cm); com escolha, os dois seguem os Ajustes
        XCTAssertEqual(UnitPref.editor(nil), "mm")
        XCTAssertEqual(UnitPref.newNote(nil), .MM)
        XCTAssertEqual(UnitPref.editor(.CM), "cm")
        XCTAssertEqual(UnitPref.newNote(.CM), .CM)
        XCTAssertEqual(UnitPref.editor(.MM), "mm")
        XCTAssertEqual(UnitPref.newNote(.MM), .MM)
        XCTAssertEqual(LengthUnit.allCases.count, 3, "o caderno continua com mm, cm e m")
    }

    /// MEDIDAS-POLEGADAS (Adauto 06/12/2026): polegadas nos Ajustes. App antigo lê "in" como sem escolha (= mm); nota nova continua em mm;
    /// o editor recebe ?un=in; a trena mostra em 1/16" (mais próximo); peça pra baixo (igual ao editor: 600 mm = 23 9/16 / 23 5/8).
    func testMEDIDAS_PolegadasNosAjustesSemMudarNotaEProjetoAntigo() {
        XCTAssertEqual(UnitPref.jsonInches, "{\"v\":1,\"unidade\":\"in\"}")
        XCTAssertTrue(UnitPref.isInches(UnitPref.jsonInches))
        XCTAssertFalse(UnitPref.isInches(UnitPref.json(.CM)))
        XCTAssertFalse(UnitPref.isInches(nil))
        XCTAssertNil(UnitPref.parse(UnitPref.jsonInches), "app antigo: polegada = sem escolha (mm), não quebra")
        XCTAssertEqual(UnitPref.newNote(UnitPref.parse(UnitPref.jsonInches)), .MM, "nota do caderno não grava polegada")
        XCTAssertEqual(UnitPref.editor(nil, inches: true), "in")
        XCTAssertEqual(UnitPref.editor(.CM, inches: false), "cm")
        XCTAssertEqual(UnitPref.editor(nil, inches: false), "mm")
        XCTAssertEqual(UnitPref.inches(600), "23 5/8\"")
        XCTAssertEqual(UnitPref.inches(600, near: false), "23 9/16\"")
        XCTAssertEqual(UnitPref.inches(3000), "118 1/8\"")
        XCTAssertEqual(UnitPref.inches(15, near: false), "9/16\"")
        XCTAssertEqual(UnitPref.inches(25.4), "1\"")
        XCTAssertEqual(UnitPref.inches(0), "0\"")
        XCTAssertEqual(LengthUnit.allCases.count, 3, "o caderno continua com mm, cm e m (nada sai)")
    }

    /// MEDIDAS-POLEGADAS: escolher inglês passa pra polegadas UMA vez (na escolha); escolha manual depois é respeitada; pt/es não mudam nada.
    @MainActor func testMEDIDAS_InglesPassaPraPolegadaSoNaEscolhaEManualRespeitada() throws {
        let f = AppPaths.files.appendingPathComponent(UnitPref.FILE)
        let antes = try? Data(contentsOf: f)
        defer { if let a = antes { try? a.write(to: f) } else { try? FileManager.default.removeItem(at: f) } }
        try? FileManager.default.removeItem(at: f)
        let app = AppModel()
        XCTAssertFalse(app.unitInches, "sem arquivo: mm, como antes")
        app.idiomaEscolhido("es", antes: "pt")
        XCTAssertFalse(app.unitInches, "espanhol não muda")
        app.idiomaEscolhido("en", antes: "pt")
        XCTAssertTrue(app.unitInches, "escolheu inglês: polegadas")
        XCTAssertTrue(UnitPref.isInches(try String(contentsOf: f, encoding: .utf8)), "gravado nos Ajustes")
        app.changeUnitPref(.CM)
        XCTAssertFalse(app.unitInches)
        XCTAssertEqual(app.unitPref, .CM)
        app.idiomaEscolhido("en", antes: "en")
        XCTAssertEqual(app.unitPref, .CM, "continuar em inglês (reabrir, atualizar) não muda a escolha manual")
        XCTAssertFalse(app.unitInches)
        app.idiomaEscolhido("pt", antes: "en")
        XCTAssertEqual(app.unitPref, .CM, "voltar pro português não muda a unidade")
    }

    /// MEDIDAS-POL-INGLES (Adauto 06/12/2026): "em inglês aparece automaticamente em polegadas"; escolha dos Ajustes sempre vale. Igual ao Android/Windows.
    func testMEDIDAS_InglesSemEscolhaMostraPolegadaEEscolhaManualVale() {
        XCTAssertTrue(UnitPref.inchesEfetivo(salvo: false, pref: nil, lang: "en"), "inglês, nunca escolheu: polegadas")
        XCTAssertFalse(UnitPref.inchesEfetivo(salvo: false, pref: nil, lang: "pt"), "português, nunca escolheu: mm como antes")
        XCTAssertFalse(UnitPref.inchesEfetivo(salvo: false, pref: nil, lang: "es"), "espanhol, nunca escolheu: mm como antes")
        XCTAssertFalse(UnitPref.inchesEfetivo(salvo: false, pref: .MM, lang: "en"), "inglês com mm escolhido: mm")
        XCTAssertFalse(UnitPref.inchesEfetivo(salvo: false, pref: .CM, lang: "en"), "inglês com cm escolhido: cm")
        XCTAssertTrue(UnitPref.inchesEfetivo(salvo: true, pref: nil, lang: "pt"), "polegadas escolhidas valem em português")
    }

    /// A preferência fica em files/ (vai no backup ZIP) e sobrevive a reabrir: grava, lê de novo do arquivo.
    func testPreferenciaFicaNaPastaDoBackupESobreviveAReabrir() throws {
        let f = AppPaths.files.appendingPathComponent(UnitPref.FILE)
        let antes = try? Data(contentsOf: f)
        defer { if let a = antes { try? a.write(to: f) } else { try? FileManager.default.removeItem(at: f) } }
        try UnitPref.json(.CM).write(to: f, atomically: true, encoding: .utf8)
        XCTAssertEqual(UnitPref.parse(try String(contentsOf: f, encoding: .utf8)), .CM)
        XCTAssertTrue(f.path.hasPrefix(AppPaths.files.path), "dentro de files/, que é o que o backup leva")
    }
}

/// Trena multimarca (pedido do Adauto, 01/12/2026): mesmos casos do Android (TrenaPerfilTest.kt).
/// Quadros montados aqui: provam o nosso código, não o que a trena real envia (PENDENTE DE TESTE REAL).
final class TrenaPerfilTests: XCTestCase {
    private func hex(_ h: String) -> [UInt8] { h.split(separator: " ").map { UInt8($0, radix: 16)! } }
    private func bosch(_ metros: Float, status: UInt8 = 0x06) -> [UInt8] {
        var bits = metros.bitPattern.littleEndian
        let f = withUnsafeBytes(of: &bits) { Array($0) }
        return [0xC0, 0x55, 0x10, status, 0x08, 0x54, 0x05] + f + [UInt8](repeating: 0, count: 8) + [0xEC]
    }
    private let MT1 = "02A6C0D1-0451-4000-B000-FB3210111989"
    private var glm: [GattChar] { [
        GattChar(servico: "1800", uuid: "2A00", avisa: false, escreve: false),
        GattChar(servico: "02A6C0D0-0451-4000-B000-FB3210111989", uuid: MT1, avisa: true, escreve: true),
    ] }
    private var outraMarca: [GattChar] { [
        GattChar(servico: "1801", uuid: "2A05", avisa: true, escreve: false),
        GattChar(servico: "FFB0", uuid: "FFB2", avisa: true, escreve: true),
        GattChar(servico: "180F", uuid: "2A19", avisa: true, escreve: false),
    ] }

    func testAnuncioBoschReconhecidoEOutraMarcaSemPerfilPodeConectar() {
        XCTAssertEqual(TrenaPerfis.doAnuncio(nome: "GLM 50-27 CG", servicos: [])?.id, "bosch-mt")
        XCTAssertEqual(TrenaPerfis.doAnuncio(nome: nil, servicos: ["FDE8"])?.id, "bosch-mt")
        XCTAssertNil(TrenaPerfis.doAnuncio(nome: "DISTO D2", servicos: []))
        XCTAssertNil(TrenaPerfis.doAnuncio(nome: nil, servicos: []))
        let (p, plano) = TrenaPerfis.doGatt(outraMarca)
        XCTAssertEqual(p.id, "diagnostico")
        XCTAssertEqual(plano.assinar.map(\.uuid), ["FFB2", "2A19"]) // sem os serviços genéricos
        XCTAssertTrue(plano.comandos.isEmpty) // não escreve nada em aparelho desconhecido
    }

    func testGLMAssinaEMandaOMesmoComandoDeAntes() {
        let (p, plano) = TrenaPerfis.doGatt(glm)
        XCTAssertEqual(p.id, "bosch-mt")
        XCTAssertEqual(plano.assinar.map(\.uuid), [MT1])
        XCTAssertEqual(plano.comandos.count, 1)
        XCTAssertEqual(plano.comandos.first?.0.uuid, MT1)
        XCTAssertEqual(plano.comandos.first?.1 ?? [], [0xC0, 0x55, 0x02, 0x01, 0x00, 0x1A])
    }

    // TRENA-GLM50C (Adauto 07/12/2026)
    func testGLM50CEscolheBoschAssinaEMandaAutosyncNa4301() {
        let SPAD1 = "00004301-0000-0041-5253-534F46540000"
        let (p, plano) = TrenaPerfis.doGatt([
            GattChar(servico: "1800", uuid: "2A00", avisa: false, escreve: false),
            GattChar(servico: "00005301-0000-0041-5253-534F46540000", uuid: SPAD1, avisa: true, escreve: true),
        ])
        XCTAssertEqual(p.id, "bosch-mt")
        XCTAssertEqual(plano.assinar.map(\.uuid), [SPAD1])
        XCTAssertEqual(plano.comandos.map { $0.0.uuid }, [SPAD1])
        XCTAssertEqual(plano.comandos.first?.1 ?? [], [0xC0, 0x55, 0x02, 0x01, 0x00, 0x1A])
    }

    func testGLM5027CGReferenciasViramMedidaEOutroModoNao() {
        for st: UInt8 in [0x04, 0x05, 0x06, 0x07] {
            XCTAssertEqual(TrenaLeitor.processa(PerfilBoschMt(), charUuid: MT1, quadro: bosch(1.235, status: st), faseAtual: .AGUARDANDO_MEDIDA).mm, 1235)
        }
        for st: UInt8 in [0x02, 0x0A, 0x12, 0x2A] {
            XCTAssertNil(TrenaLeitor.processa(PerfilBoschMt(), charUuid: MT1, quadro: bosch(1.235, status: st), faseAtual: .AGUARDANDO_MEDIDA).mm)
        }
    }

    func testEstadosAoConectar() {
        XCTAssertEqual(TrenaLeitor.faseAoConectar(PerfilBoschMt(), recebimentosLigados: 1), .AGUARDANDO_MEDIDA)
        XCTAssertEqual(TrenaLeitor.faseAoConectar(PerfilDiagnostico(), recebimentosLigados: 2), .LEITURA_NAO_COMPATIVEL)
        XCTAssertEqual(TrenaLeitor.faseAoConectar(PerfilDiagnostico(), recebimentosLigados: 0), .LEITURA_NAO_COMPATIVEL)
    }

    func testQuadroValidoViraMmInteiroIgualAoVisor() {
        let q = TrenaLeitor.processa(PerfilBoschMt(), charUuid: MT1, quadro: bosch(1.235), faseAtual: .AGUARDANDO_MEDIDA)
        XCTAssertEqual(q.mm, 1235)
        XCTAssertEqual(q.fase, .MEDIDA_RECEBIDA)
        XCTAssertEqual(Units.format(q.mm ?? 0, .MM), "1235 mm")
        XCTAssertEqual(Units.format(q.mm ?? 0, .CM), "123,5 cm")
        for (m, mm) in [(Float(0.05), 50.0), (0.5477, 548.0), (2.345, 2345.0), (12.0, 12000.0)] {
            XCTAssertEqual(TrenaLeitor.processa(PerfilBoschMt(), charUuid: MT1, quadro: bosch(m), faseAtual: .AGUARDANDO_MEDIDA).mm, mm)
        }
    }

    func testInvalidosNaoViramMedidaNemMudamOEstado() {
        let invalidos: [[UInt8]] = [bosch(1.235, status: 0x02), BoschProtocol.ENABLE_AUTOSYNC, [0xC0, 0x55], [], bosch(.nan), bosch(-3), bosch(5000), bosch(0.001)]
        for f in invalidos {
            let q = TrenaLeitor.processa(PerfilBoschMt(), charUuid: MT1, quadro: f, faseAtual: .AGUARDANDO_MEDIDA)
            XCTAssertNil(q.mm, BoschProtocol.toHex(f))
            XCTAssertEqual(q.fase, .AGUARDANDO_MEDIDA)
        }
    }

    func testPerfilBoschLeIgualAoParserDeAntes() {
        for f in [bosch(2), bosch(2, status: 0x02), hex("c0 55 06 00 00 00 20 40 00 00"), hex("c0 01 02"), BoschProtocol.ENABLE_AUTOSYNC] {
            XCTAssertEqual(PerfilBoschMt().interpreta(charUuid: MT1, quadro: f).mm, BoschProtocol.parseMm(f), BoschProtocol.toHex(f))
        }
    }

    func testSemPerfilNenhumQuadroViraMedida() {
        var bits = Float(1.235).bitPattern.littleEndian
        let solto = withUnsafeBytes(of: &bits) { Array($0) }
        for f in [bosch(1.235), hex("31 2e 32 33 35 6d 0d 0a"), solto, hex("d3 04 00 00")] {
            let q = TrenaLeitor.processa(PerfilDiagnostico(), charUuid: "FFB2", quadro: f, faseAtual: .LEITURA_NAO_COMPATIVEL)
            XCTAssertNil(q.mm, BoschProtocol.toHex(f))
            XCTAssertEqual(q.fase, .LEITURA_NAO_COMPATIVEL)
            XCTAssertTrue(q.linha.hasPrefix(BoschProtocol.toHex(f)))
            XCTAssertTrue(q.linha.contains("formato desconhecido"))
        }
    }

    // D3 (Adauto 01/12/2026): transmissão repetida ou antiga não é reaplicada
    func testFiltroDescartaIdenticoEmMenosDe1sEAntigoAposConectar() {
        let f = TrenaFiltro()
        f.conectou(0)
        let q = bosch(2.345)
        XCTAssertTrue(f.aceita(q, 5_000))
        XCTAssertFalse(f.aceita(q, 5_300))
        XCTAssertFalse(f.aceita(q, 5_900))
        XCTAssertTrue(f.aceita(q, 7_000)) // mediu de novo a mesma parede: entra
        XCTAssertTrue(f.aceita(bosch(2.346), 7_100))
        f.conectou(10_000)
        XCTAssertFalse(f.aceita(bosch(1.235), 10_200))
        XCTAssertFalse(f.aceita(bosch(1.235), 11_499))
        XCTAssertTrue(f.aceita(bosch(1.235), 12_600))
        f.conectou(60_000)
        XCTAssertFalse(f.aceita(bosch(0.9), 60_500)) // antiga, reenviada ao reconectar
        XCTAssertTrue(f.aceita(bosch(0.9), 61_600))
        f.desconectou() // conectando de novo: nada vira medida até o próximo conectou
        XCTAssertFalse(f.aceita(bosch(2), 90_000))
        f.conectou(100_000)
        XCTAssertFalse(f.aceita(bosch(2), 100_900))
        XCTAssertTrue(f.aceita(bosch(2), 101_600))
    }

    func testPerfisDeHojeNoIPhoneSaoHomologados() {
        XCTAssertTrue(PerfilBoschMt().homologado)
        XCTAssertFalse(PerfilDiagnostico().homologado)
    }

    // Estado da tela como código puro (Chefe 01/12/2026): aguardando → medida recebida; filtrado e desconectado não mudam
    func testTelaDepoisDoQuadro() {
        func passo(_ p: TrenaPerfil, _ t: TrenaTela, _ q: [UInt8], conectada: Bool = true, descartada: Bool = false) -> TrenaTela {
            TrenaLeitor.telaDepois(t, conectada: conectada, TrenaLeitor.processa(p, charUuid: "x", quadro: q, faseAtual: t.fase), descartada: descartada)
        }
        var t = TrenaTela()
        t = passo(PerfilBoschMt(), t, bosch(1.235), conectada: false)
        XCTAssertEqual(t, TrenaTela())
        t = TrenaTela(fase: TrenaLeitor.faseAoConectar(PerfilBoschMt(), recebimentosLigados: 1))
        XCTAssertEqual(t.fase, .AGUARDANDO_MEDIDA)
        t = passo(PerfilBoschMt(), t, BoschProtocol.ENABLE_AUTOSYNC)
        XCTAssertEqual(t.fase, .AGUARDANDO_MEDIDA)
        t = passo(PerfilBoschMt(), t, bosch(0.777), descartada: true)
        XCTAssertEqual(t, TrenaTela(fase: .AGUARDANDO_MEDIDA, mm: nil))
        t = passo(PerfilBoschMt(), t, bosch(1.235))
        XCTAssertEqual(t, TrenaTela(fase: .MEDIDA_RECEBIDA, mm: 1235))
        t = passo(PerfilBoschMt(), t, bosch(1.235, status: 0x02))
        XCTAssertEqual(t, TrenaTela(fase: .MEDIDA_RECEBIDA, mm: 1235))
        t = passo(PerfilBoschMt(), t, bosch(2.5))
        XCTAssertEqual(t, TrenaTela(fase: .MEDIDA_RECEBIDA, mm: 2500))
        // sem perfil: nunca chega a "medida recebida" e não mostra valor
        var d = TrenaTela(fase: TrenaLeitor.faseAoConectar(PerfilDiagnostico(), recebimentosLigados: 1))
        d = passo(PerfilDiagnostico(), d, bosch(1.235))
        XCTAssertEqual(d, TrenaTela(fase: .LEITURA_NAO_COMPATIVEL, mm: nil))
    }
}
