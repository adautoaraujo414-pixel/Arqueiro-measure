# Trena multimarca — "Ferramentas Bluetooth"

Pedido do Adauto (01/12/2026), feito pelo Claude 8 no ramo `claude/trena-multimarca`.
Objetivo: a tela encontra e conecta trena de qualquer marca; a medida só entra na folha quando o formato é conhecido e validado.

## Como ficou dividido
| Parte | O que faz | Onde |
|---|---|---|
| Conexão (rádio) | busca, conexão, pareamento, reconexão, "Última trena", diagnóstico. **Não sabe de marca.** | Android `ble/BoschBle.kt` · iOS `BLE/BoschBLE.swift` · Windows `ble/BoschBle.kt` (continua sem conexão) |
| Perfil | reconhece o anúncio, diz o que assinar/escrever e interpreta o quadro | `ble/TrenaPerfil.kt` (app e Windows, mesmo arquivo) · `BLE/TrenaPerfil.swift` |
| Registro | lista ordenada de perfis | `TrenaPerfis.lista` |
| Leitor | do quadro até "vira medida ou não" + estado da tela (`TrenaTela`, `telaDepois`) — puro, testável | `TrenaLeitor` |

Os nomes de arquivo/classe `BoschBle` ficaram como estavam para não mexer no que funciona.

### Acrescentar uma trena nova
1. Criar um `object PerfilXxx : TrenaPerfil` (Kotlin) e `struct PerfilXxx: TrenaPerfil` (Swift).
2. Pôr em `TrenaPerfis.lista` (a ordem é a prioridade).
3. Testes do interpretador com pacotes reais do diagnóstico (visor × bytes).
A conexão não muda.

## Perfis de hoje
- **`bosch-mt`** — o que o app já fazia, byte a byte: características do serviço Bosch (`0xFDE8`, `02a6c0d0-0451-4000-b000-fb3210111989` ou sufixo `-0451-4000-b000-fb3210111989`), assina todas as que avisam, escreve `C0 55 02 01 00 1A` nas que aceitam escrita, lê `C0 55 10 … float32 LE em metros nos bytes 7–10` quando o byte 3 é "distância simples" (`b3 >> 2 == 1`: 04 frente, 05 tripé, 06 traseira, 07 pino; TRENA-GLM50C, 07/12). Desde 07/12 também reconhece o serviço `00005301-0000-0041-5253-534F46540000` / característica `00004301-…` (GLM 50 C original e PLR 30/40/50 C): mesmo autosync, mesmo quadro. O "procura um float plausível em outro quadro C0" foi mantido **só neste perfil** (decisão D2, 01/12).
- **`diagnostico`** — aparelho sem perfil: assina tudo que avisa (menos os serviços genéricos 1800/1801), **não escreve nada no aparelho e nunca entrega medida**. Mostra serviços, características e bytes.

## Busca
- "Procurar de novo": trenas que algum perfil reconhece (igual a antes).
- "Mostrar todos": tudo que o sistema entregar, inclusive sem nome ("Sem nome (xx:xx)"). Reconhecidas primeiro, depois por sinal.
- Cada linha diz "Encontrada" ou "Encontrada · sem perfil conhecido (pode tentar conectar)". Conectar funciona em qualquer uma.
- "Última trena": qualquer conexão grava (decisão D7).

## Estados na tela
| Texto | Quando |
|---|---|
| Encontrada | na lista da busca |
| Conectada · aguardando medida | perfil conhecido, recebimento ligado, nenhuma medida ainda |
| Medida recebida · 1235 mm | chegou distância válida (mostra na unidade dos Ajustes) |
| Conectada · leitura ainda não compatível | sem perfil, ou chegou quadro de formato desconhecido |

## Regras de segurança da folha
- Encontrar, conectar e reconectar não geram leitura: só quadro recebido gera, e só `Leitura.Distancia` de perfil que interpreta medida.
- Validação antes de aplicar: cabeçalho do quadro, tipo distância (status `06`), faixa 5 mm–300 m, mm inteiro como o visor (1,235 m → 1235 mm / 123,5 cm).
- Desconhecido, inválido ou de outro tipo: a cota fica como está e nada entra no desfazer.
- O caminho da medida válida não mudou: editor de móveis → `arqueLaser`; folha → cota/segmento selecionado (`assignReading`, com ↶/↷); senão fica nos chips de leituras recentes.

## O que as fontes públicas dizem (ver `engenharia/REFERENCIAS.md`)
| Modelo | Fonte | Transporte | Formato | Situação |
|---|---|---|---|---|
| GLM 50-27 CG | uso do Adauto + gist ketan ("GLM 50CG") | BLE | `bosch-mt` | funciona hoje (aparelho do Adauto) |
| GLM 50 C | philipptrenz/BOSCH-GLM-rangefinder | **Bluetooth clássico (serial)**, comando `C0 40 00 EE`, resposta uint32 LE × 0,05 mm | `bosch-serial`, **não homologado** | PENDENTE DE TESTE REAL: só o aparelho diz se ela fala BLE (`bosch-mt`) ou clássico. Nos dois casos o diagnóstico mostra |
| Outra marca | nenhuma fonte confiável de bytes | — | — | só diagnóstico |

Nenhum byte foi inventado: o que não tem fonte fica em diagnóstico.

## Bluetooth clássico (Android) — D1, 01/12
- A busca roda o BLE e o clássico juntos. Do clássico entram: as já pareadas no aparelho e as achadas na descoberta. Em "Procurar de novo" só as de nome Bosch; em "Mostrar todos", todas. A linha diz "· Bluetooth clássico".
- Conectar tenta o serial padrão (SPP `00001101-…`) com e sem pareamento; cada tentativa e os serviços SDP vão para o diagnóstico.
- Perfil `bosch-serial` (**não homologado**; fonte philipptrenz): resposta `[status][tamanho][uint32 LE × 0,05 mm][checksum]`. O checksum não é conferido. Ele é CRC-8 (polinômio 0xA6, valor inicial 0xAA, manual MT da Bosch; ver REFERENCIAS, TRENA-GLM50C).
- Botão "Pedir uma medida à trena (teste)": manda `C0 40 00 EE` (o laser dispara). Só aparece nessa conexão. É o único momento em que o app escreve no serial.
- **Não homologado na tela:** "Conectada · leitura ainda não compatível · lido 1235 mm, não aplicado: compare com o visor". Nada vai para a folha, nem para os chips de leituras.
- Sem perfil pelo clássico: perfil `serial-texto` (01/12), **só diagnóstico**. Muitas trenas simples mandam a medida como texto ("1.235m" e fim de linha): o app separa por linha e mostra os bytes e o texto. Nunca vira medida nem "lido" (formato e unidade de cada marca não são conhecidos) e não escreve nada no aparelho. Sem fim de linha, mostra o que chegou na hora, sem segurar bytes.
- Queda da conexão clássica: avisa e espera "Última trena" (sem nova tentativa automática; a do BLE continua 5×).
- iOS não tem Bluetooth clássico serial para acessório comum; Windows continua sem conexão.

## Repetida e antiga — D3, 01/12
`TrenaFiltro`: idêntico byte a byte em menos de 1 s do anterior igual → descartado; qualquer quadro até 1,5 s depois de conectar/reconectar → descartado. O diagnóstico mostra a linha com "(ignorada: repetida ou logo depois de conectar)". Android e iOS. Enquanto a conexão está sendo preparada nada vira medida; a janela de 1,5 s conta do último passo da preparação. Relógio monotônico (não muda se acertarem a hora do aparelho).

## Decisões
Todas em `engenharia/DECISOES_TECNICAS.md` (TRENA-MULTIMARCA). **D8** (pareamento): só depois do toque em Conectar; se o aparelho exigir, o sistema pede, com ou sem perfil; se falhar, a mensagem manda parear nos Ajustes.

## Testes
- Kotlin (app e Windows, iguais): `TrenaPerfilTest` (34) + `BoschProtocolTest` (8, sem mudança).
- iOS: `TrenaPerfilTests` em `CoreTests.swift` (10).
- Em 01/12 rodaram aqui só os de Kotlin puro (perfis, protocolo, filtro, serial, folha, unidades): 69/69 nos dois lados.
  **Não compilados aqui:** `BoschBle.kt` do Android (BLE e clássico), as telas Compose e todo o Swift (o ambiente não baixa o SDK do Android nem tem Xcode). Precisam do CI.

Testes de volume (01/12, pedido do Chefe), todos com semente fixa: 5000 quadros do serial Bosch partidos em blocos de 1 a 23 bytes; 20 mil blocos de lixo (não trava, não perde byte, nunca guarda mais de 64); 3000 linhas de texto partidas; filtro com 50 mil eventos em relógio simulado contra a regra reescrita no teste; limites exatos de 1000 e 1500 ms; estado da tela por perfil (homologado, não homologado, sem perfil).

## Homologação (modelo × plataforma)
"Sim" só com medida real conferida com o visor.
| Modelo | Plataforma | Encontrada | Conectada | Medida real |
|---|---|---|---|---|
| GLM 50-27 CG | Android (Tab S9 FE) | pendente de aparelho | pendente de aparelho | pendente de aparelho |
| GLM 50-27 CG | iOS | pendente de aparelho | pendente de aparelho | pendente de aparelho |
| GLM 50 C | Android | pendente de aparelho | pendente de aparelho | pendente de aparelho |
| GLM 50 C | iOS | pendente de aparelho | pendente de aparelho | pendente de aparelho |
| Outra marca | Android / iOS | pendente de aparelho | pendente de aparelho | não (só diagnóstico) |
| Qualquer | Windows | não (sem Bluetooth de trena) | não | não |

## Como fechar o perfil da GLM 50 C a partir do print do diagnóstico
O diagnóstico lista o mais novo em cima. Ler de baixo para cima.

**1. Por onde ela apareceu e conectou**
- Na lista: 1 linha ou 2 (uma com "· Bluetooth clássico")? Qual conectou?
- BLE: linhas `SERVIÇO …` e `  char … [ler,escrever,notificar,indicar]`. Clássico: linhas `SDP …`, `Conectado por serial` ou `Não conectou por …: motivo`.

**2. Se conectou por BLE**
| O que aparece | O que significa | O que fazer |
|---|---|---|
| `SERVIÇO 02a6c0d0-0451-4000-b000-fb3210111989` e "Perfil de leitura: Bosch" | mesmo protocolo da 50-27 CG | conferir 5 medidas visor × folha; batendo, a 50 C está homologada sem mudar código |
| quadros `C0 55 10 06 …  → N mm` com N igual ao visor | formato confirmado | idem |
| quadros `C0 55 …` com "(sem medida)" enquanto o visor mostra valor | mesmo envelope, outro tipo de quadro | preciso de 3 quadros + o visor de cada um para achar o campo |
| "Sem perfil de leitura conhecido" e outros `SERVIÇO` | outro protocolo no BLE | preciso de todos os SERVIÇO/char e de 3 quadros + visor; perfil novo |
| nenhum quadro ao medir | ela não envia sozinha por essa característica | ver se há característica com "escrever"; pode precisar de comando |

**3. Se conectou por clássico**
| O que aparece | O que significa | O que fazer |
|---|---|---|
| `00 04 xx xx xx xx cc  → lido N mm` com N igual ao visor (pelo botão de teste) | protocolo da fonte confirmado | repetir em 5 medidas; batendo, viro `homologado` e ela passa a gravar na folha |
| "lido N mm" diferente do visor | campo ou escala diferente (a fonte soma 40/110 mm conforme a referência da medição: frente, tripé ou traseira) | anotar visor, N e qual referência está no visor |
| primeiro byte `01`, `03`, `04`, `05`, `08` ou `0A` e "(sem medida)" | a trena respondeu com erro (tempo, checksum, comando desconhecido, nível de acesso, hardware, não pronta) | `04` = o comando não é esse neste modelo |
| bytes chegam ao apertar o botão DA TRENA | ela envia sozinha | ótimo: não precisa do botão de teste; preciso de 3 quadros + visor |
| nada chega ao apertar o botão da trena, só pelo botão de teste | só responde a pedido | decisão do Adauto: usar um botão "Medir" no app, ou procurar o comando que liga o envio automático |
| `Não conectou por serial…` e existem linhas `SDP` | o canal não é o serial padrão | me mandar as linhas SDP; a fonte usa a porta 5 direto na 50 C |
| `Não conectou…` sem nenhuma linha SDP | não pareada, fora de alcance, ou ela não tem clássico | parear em Ajustes › Bluetooth e repetir |

**4. O que eu preciso receber, no mínimo**
- Print do diagnóstico inteiro, rolado até a primeira linha ("Conectando a …").
- 3 medidas diferentes (curta, média, longa; ex.: ~0,3 m, ~1,2 m, ~3 m) com o valor do visor de cada uma, na ordem.
- Qual referência de medição está no visor da trena (frente ou traseira) e a unidade do visor.
- Modelo exato na etiqueta (GLM 50 C, GLM 50 CG, GLM 50-27 C…) e, se der, o nome com que ela aparece nos Ajustes do tablet.
- O estado que a tela mostrou no alto.

**5. Só depois disso** eu marco o modelo como compatível, e registro aqui a tabela visor × folha.
