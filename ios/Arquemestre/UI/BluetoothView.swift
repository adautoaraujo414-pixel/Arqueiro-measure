import SwiftUI
import MultipeerConnectivity

/// "Ferramentas Bluetooth": procurar, conectar e diagnosticar a trena Bosch.
struct BluetoothView: View {
    @EnvironmentObject var app: AppModel
    @EnvironmentObject var ble: BoschBLE
    @Environment(\.dismiss) private var dismiss

    /// Trena multimarca (01/12/2026): conectada mostra o que está acontecendo com a leitura.
    private var statusText: String {
        guard ble.state == .CONNECTED else { return ble.state.text }
        switch ble.fase {
        case .AGUARDANDO_MEDIDA: return tr("Conectada · aguardando medida")
        case .MEDIDA_RECEBIDA: return tr("Medida recebida") + (ble.lastMm.map { " · " + (app.unitInches ? UnitPref.inches($0) : Units.format($0, app.unitPref ?? .MM)) } ?? "")
        case .LEITURA_NAO_COMPATIVEL:
            return tr("Conectada · leitura ainda não compatível") + (ble.lastMm.map { " · " + tr("lido {0}, não aplicado: compare com o visor", (app.unitInches ? UnitPref.inches($0) : Units.format($0, app.unitPref ?? .MM))) } ?? "")
        case .NENHUMA: return ble.state.text
        }
    }

    var body: some View {
        NavigationStack {
            List {
                Section {
                    Text(statusText).font(.headline)
                    LinearGradient(colors: [Color(argb: 0xFFE53935), Color(argb: 0xFFF5B400), Color(argb: 0xFF2E9E57), Color(argb: 0xFF1E5BD8), Color(argb: 0xFF8E24AA)], startPoint: .leading, endPoint: .trailing)
                        .frame(height: 4).clipShape(Capsule())
                    if !ble.message.isEmpty { Text(ble.message).font(.footnote).foregroundColor(.secondary) }
                    Text(tr("Protocolo não oficial, testado com a Bosch GLM 50-27 CG. Em outros modelos, confira cada valor com o visor da trena."))
                        .font(.footnote).foregroundColor(Color(argb: 0xFFFF8A80))
                    // D6 (Adauto, 01/12/2026): o aviso continua e ganha a frase das outras marcas
                    Text(tr("Em trenas de outras marcas e modelos, a medida deve ser conferida com o visor."))
                        .font(.footnote).foregroundColor(Color(argb: 0xFFFF8A80))
                }
                if ble.state == .CONNECTED {
                    Section {
                        HStack {
                            Text(ble.deviceName ?? "Bosch")
                            Spacer()
                            Button(tr("Desconectar")) { ble.disconnect() }
                        }
                    }
                } else {
                    Section(tr("Ferramentas encontradas")) {
                        if ble.found.isEmpty { Text(ble.state == .SCANNING ? tr("Procurando…") : tr("Ligue a trena e ative o Bluetooth nela.")).foregroundColor(.secondary) }
                        ForEach(ble.found) { d in
                            HStack {
                                Image(systemName: "dot.radiowaves.left.and.right").foregroundColor(Ui.distBlue)
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(d.name)
                                    Text(d.known ? tr("Encontrada") : tr("Encontrada · sem perfil conhecido (pode tentar conectar)")).font(.caption).foregroundColor(.secondary)
                                }
                                Spacer()
                                Button(tr("Conectar")) { ble.connect(d.id, name: d.name) }
                            }
                        }
                        HStack {
                            Button(tr("Procurar de novo")) { ble.startScan() }
                            Spacer()
                            Button(tr("Mostrar todos")) { ble.startScan(all: true) }
                        }.buttonStyle(.borderless)
                        if ble.lastId != nil { Button(tr("Última trena ({0})", ble.lastName ?? tr("Bosch"))) { ble.reconnectLast() } }
                    }
                }
                Section {
                    Toggle(tr("Mostrar painel da trena na folha"), isOn: Binding(get: { !app.trenaHidden }, set: { app.setTrenaHidden(!$0) }))
                    HStack { Text(tr("Tamanho do painel")); Slider(value: Binding(get: { app.trenaScale }, set: { app.setTrenaScale($0) }), in: 0.5...1.3) }
                    Text(tr("Com o painel oculto, a medida continua indo direto para a cota ou o trecho selecionado.")).font(.caption).foregroundColor(.secondary)
                }
                if !ble.log.isEmpty {
                    Section(tr("Diagnóstico: últimos quadros recebidos")) {
                        ForEach(Array(ble.log.enumerated()), id: \.offset) { _, l in Text(l).font(.system(size: 11, design: .monospaced)).foregroundColor(.secondary) }
                    }
                }
            }
            .navigationTitle(tr("Ferramentas Bluetooth®")).navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button(tr("Fechar")) { dismiss() } } }
            .onAppear { if ble.state != .CONNECTED && ble.state != .CONNECTING { ble.startScan() } }
            .onDisappear { ble.stopScan() }
        }
    }
}

/// Ver o projeto de outro iPhone/iPad (ao vivo, só visualização).
struct PeerViewPicker: View {
    @EnvironmentObject var app: AppModel
    @EnvironmentObject var peer: PeerShare
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        NavigationStack {
            List {
                Section {
                    Text(tr("Só aparecem aparelhos com o Arquemestre compartilhando. Você vê o projeto ao vivo, com todas as medidas, mas não altera nada.")).font(.footnote)
                    Text(tr("Funciona entre iPhones e iPads com o Arquemestre. De outros aparelhos, mande o backup ZIP.")).font(.caption).foregroundColor(.secondary)
                }
                Section(tr("Aparelhos por perto")) {
                    if peer.found.isEmpty { Text(tr("Procurando… no aparelho do dono: Editor de móveis → 📤 Compartilhar.")).foregroundColor(.secondary) }
                    ForEach(peer.found, id: \.self) { p in
                        Button("📐 " + PeerShare.display(p)) {
                            peer.connect(p)
                            app.moveisView = true
                            app.screen = .moveis
                            dismiss()
                        }
                    }
                }
            }
            .navigationTitle(tr("Ver projeto de outro aparelho")).navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button(tr("Fechar")) { peer.disconnect(); dismiss() } } }
            .onAppear { peer.browse() }
        }
    }
}

/// Dono: compartilhando o projeto aberto.
struct ShareHostView: View {
    @EnvironmentObject var app: AppModel
    @EnvironmentObject var peer: PeerShare
    @Environment(\.dismiss) private var dismiss
    var onPush: () -> Void
    var body: some View {
        VStack(spacing: 14) {
            Text(tr("Compartilhar projeto")).font(.title3.bold())
            Text(peer.hosting ? tr("📡 Compartilhando · ") + (peer.viewers == 0 ? tr("ninguém vendo ainda") : tr("{0} vendo agora", peer.viewers)) : tr("Ligando…"))
            Text(tr("No outro iPhone/iPad (com o Arquemestre): menu ⋯ → Ver projeto de outro iPhone → escolher “{0}”. Lá só aparecem aparelhos com o Arquemestre. Ele vê tudo ao vivo, mas não altera nada.", PeerShare.shareName(app.company.name)))
                .font(.footnote).foregroundColor(.secondary).multilineTextAlignment(.center)
            HStack {
                Button(tr("Parar de compartilhar"), role: .destructive) { peer.stopHost(); dismiss() }
                Spacer()
                Button(tr("Continuar editando")) { dismiss() }.buttonStyle(.borderedProminent)
            }
        }
        .padding(24)
        .presentationDetents([.medium])
        .onAppear { peer.startHost(company: app.company.name); onPush() }
    }
}
