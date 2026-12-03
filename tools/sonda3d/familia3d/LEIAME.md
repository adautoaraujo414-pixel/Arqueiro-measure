# Família 3D (193 testes)

O critério é só o NOME do teste. Entram os testes cujo nome tem `3D`, `SOLIDO`, `Solido`, `Planta`, `FASE3`, `Fita` ou `Frente`:

    grep -E "3D|SOLIDO|Solido|Planta|FASE3|Fita|Frente" nomes.txt

`nomes.txt` é a lista dos 856 testes da bateria, tirada do Swift no e42eaeb6.

É um recorte prático. Não é a lista dos testes que tocam o 3D pelo conteúdo. A seleção pelo conteúdo do teste (`__boxes|open3D|__build|re3|org3api`) é mais larga: 453 testes. Qual delas vale como "família 3D" é decisão do Chefe.

Arquivos:
- `nomes_193.txt`: os 193 nomes;
- `familia3d_193.rx`: o regex com os 193, ancorado (^(...)$);
- `f3d0..2.rx`: o mesmo, partido em 3 (linha % 3);
- `fam.sh <árvore> <tag> <janela> <porta-base>`: roda as 3 partes em paralelo com tools/bateria_editor.py.
