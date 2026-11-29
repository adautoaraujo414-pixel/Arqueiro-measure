# Evidência final do 3D (Code 1, 29/11/2026)

Prints do 3D em tamanho de tablet (1024 × 1366, densidade 2), tirados no Chromium sem tela do servidor de testes.
**Não são do aparelho.** O corte com a câmera perto do d878e185 dependia do depth de 16 bits do tablet e não aparece neste Chromium: os prints "antes" e "depois" de perto saem iguais aqui.

- `depois_700545fb_*`: versão em auditoria (claude/etapa-3-planta @ 700545fb).
  1. cozinha de exemplo de longe; 2. de perto; 3. bem perto (bancada e frentes);
  4. balcão sozinho, câmera na frente e perto; 5. aéreo com tamponamento, de baixo e perto.
- `antes_d878e185_*` (2, 3, 4): o commit revertido, mesma câmera, para comparação.

Sonda de geometria (`tools/sondas/geometria_3d_code1.js`), catálogo inteiro (138 modelos) × 3 paredes (414):
- peça entrando em outra (> 1 mm, só o corpo da peça; ferragem, fita e marcações fora): **0**;
- régua/tira/engrosso dentro do vão interno: só a régua (grade) do porta-tempero, que é peça interna do aramado;
- peça do corte sem desenho no 3D: Canto em L (aéreo) e Canto L guarda-roupa, esquerdo e direito, nas paredes **laterais** (e/d): faltam a "Lateral do canto (fim do lado)" e a "Porta#2". Igual no publicado antes e no 482bad08 (não é regressão).
