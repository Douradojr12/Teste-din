# Fonte dos dados nutricionais

`taco_composicao.csv` é a Tabela Brasileira de Composição de Alimentos (TACO, 4ª edição,
NEPA/UNICAMP), na versão normalizada publicada em https://github.com/brolesi/taco
(licença MIT, © 2026 Fabio Fogliarini Brolesi), arquivo `data/processed/taco/taco_composicao.csv`.

Valores por 100 g de parte comestível. Campos vazios significam dado ausente na tabela
original (NA) ou traço (Tr). O gerador de seed (`scripts/build-seed.ts`) trata:

- `energia_kcal` vazio → ingrediente sem dado; a receita que o usa fica sem cálculo.
- proteína/carboidrato/lipídeo vazios com energia presente → 0 (traço ou não aplicável).
- fibra vazia → 0 para alimentos de origem animal e gorduras; "sem dado" para os demais.
