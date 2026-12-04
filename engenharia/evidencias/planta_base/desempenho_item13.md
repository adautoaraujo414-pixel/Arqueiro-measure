# PLANTA-BASE · desempenho (item 13) · 04/12/2026

Medido no Chromium headless da bateria (sem GPU, swiftshader), 1366×768, máquina sem outra bateria rodando, 3 rodadas de cada.
Mediana de 15 repetições por número. Antes = ac64e8a4 (sem a planta); depois = 32e6ea23. Sonda: tempo de `__build()` (monta o 3D), `draw()` (2D) e da troca de parede (`wvGo` ida e volta).

| Cenário | Medida | Antes (3 rodadas) | Depois (3 rodadas) |
|---|---|---|---|
| A · cozinha antiga com 30 módulos (sem planta) | montar o 3D | 14,5 · 14,1 · 15,9 ms | 13,5 · 20,5 · 13,2 ms |
| | desenhar o 2D | 11,0 · 10,3 · 11,7 ms | 10,4 · 11,2 · 10,3 ms |
| | trocar de parede (ida e volta) | 38,0 · 33,7 · 42,2 ms | 46,2 · 44,8 · 39,2 ms |
| B · casa de 6 cômodos, 17 paredes, 17 módulos (só existe depois) | montar o 3D | — | 27,9 · 42,6 · 26,2 ms |
| | desenhar o 2D | — | 20,6 · 13,5 · 13,7 ms |
| | trocar de parede (face nova, ida e volta) | — | 43,0 · 31,1 · 30,8 ms |
| | abrir a planta | — | 67,5 · 44,8 · 48,9 ms |
| | trocar de cômodo na planta | — | 13,3 · 7,7 · 9,1 ms (antes do cache das caixas: ~40 ms) |

- Projeto antigo: os números ficam dentro da variação entre rodadas (sem regressão medida). A troca de parede depois ficou alguns ms acima na média (39–46 contra 34–42), dentro do ruído desta máquina. Repetir num aparelho real.
- Planta: trocar de cômodo/parede não reconstrói o 3D: as caixas dos móveis vistas de cima ficam guardadas enquanto o projeto não muda.
- Memória: a sonda roda os 2 cenários na mesma página, e o heap acumula entre rodadas (63 → 138 MB "antes"). O número não compara versões. Medir memória num aparelho real com a página recarregada a cada cenário.
- **Pendente (pedido do Adauto):** medir em iPhone, iPad, Android e Windows reais, no mesmo aparelho e com o mesmo projeto, antes e depois.
