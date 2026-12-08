import type { IngredientDef } from './types';

/**
 * Cadastro de ingredientes.
 *
 * Nutrientes: `taco` aponta o número do alimento na TACO 4ª ed. (valores lidos de
 * data/taco/taco_composicao.csv pelo gerador). Quando a TACO não tem o alimento, `manual`
 * registra a fonte (USDA FoodData Central ou média de rótulos) — esses itens estão listados
 * no README como "fonte complementar" e devem ser conferidos pela nutricionista responsável.
 *
 * Preços: estimativas de referência em R$/kg (ou R$/L) para supermercados de capitais
 * brasileiras em dez/2026. São editáveis no painel administrativo e exibidos como estimativa.
 *
 * Unidades: gramas de parte comestível por unidade/medida caseira.
 */
export const INGREDIENTS: IngredientDef[] = [
  // ------------------------------------------------------------------ Grãos e cereais
  { id: 'arroz-integral', name: 'Arroz integral (cru)', section: 'Grãos e cereais', taco: 2, units: { xicara: 190, colher_sopa: 15 }, price: 9 },
  { id: 'arroz-branco', name: 'Arroz branco (cru)', section: 'Grãos e cereais', taco: 4, units: { xicara: 190, colher_sopa: 15 }, price: 6.5 },
  { id: 'aveia', name: 'Aveia em flocos', section: 'Grãos e cereais', taco: 7, units: { colher_sopa: 10, xicara: 80 }, price: 18, allergens: ['gluten'], aliases: ['aveia', 'farelo de aveia', 'farinha de aveia'] },
  { id: 'farinha-trigo', name: 'Farinha de trigo', section: 'Grãos e cereais', taco: 35, units: { colher_sopa: 8, xicara: 120 }, price: 6, allergens: ['gluten'], aliases: ['trigo'] },
  { id: 'macarrao', name: 'Macarrão de sêmola (cru)', section: 'Grãos e cereais', taco: 40, price: 10, allergens: ['gluten'], aliases: ['massa', 'espaguete', 'penne'] },
  {
    id: 'macarrao-integral', name: 'Macarrão integral (cru)', section: 'Grãos e cereais', price: 20, allergens: ['gluten'], aliases: ['massa integral'],
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 20124 — Pasta, whole-wheat, dry', kcal: 348, p: 14.6, c: 75, f: 1.4, fiber: 8.3 },
  },
  { id: 'flocao-milho', name: 'Flocão de milho (para cuscuz)', section: 'Grãos e cereais', taco: 33, units: { xicara: 100, colher_sopa: 8 }, price: 7, aliases: ['cuscuz', 'farinha de milho', 'milho'] },
  { id: 'pao-integral', name: 'Pão de forma integral', section: 'Grãos e cereais', taco: 52, units: { fatia: 25 }, price: 18, allergens: ['gluten'], aliases: ['pão', 'torrada'] },
  { id: 'pao-frances', name: 'Pão francês', section: 'Grãos e cereais', taco: 53, units: { un: 50 }, price: 16, allergens: ['gluten'], aliases: ['pão'] },
  {
    id: 'tortilha-integral', name: 'Tortilha integral (wrap)', section: 'Grãos e cereais', units: { un: 40 }, price: 45, allergens: ['gluten'], aliases: ['wrap', 'tortilha', 'rap10'],
    manual: { source: 'rotulo', ref: 'Média de rótulos de tortilhas integrais vendidas no Brasil', kcal: 300, p: 8.5, c: 47, f: 7.5, fiber: 6.5 },
  },
  {
    id: 'goma-tapioca', name: 'Goma de tapioca hidratada', section: 'Grãos e cereais', units: { colher_sopa: 15 }, price: 12, aliases: ['tapioca', 'goma'],
    manual: { source: 'rotulo', ref: 'Média de rótulos de goma de tapioca hidratada', kcal: 240, p: 0, c: 60, f: 0, fiber: 0 },
  },
  {
    id: 'trigo-kibe', name: 'Trigo para kibe (triguilho)', section: 'Grãos e cereais', units: { xicara: 140 }, price: 15, allergens: ['gluten'], aliases: ['triguilho', 'bulgur'],
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 20012 — Bulgur, dry', kcal: 342, p: 12.3, c: 75.9, f: 1.3, fiber: 12.5 },
  },
  { id: 'amido-milho', name: 'Amido de milho', section: 'Grãos e cereais', taco: 42, units: { colher_sopa: 10 }, price: 18, aliases: ['maisena'] },
  { id: 'farinha-mandioca', name: 'Farinha de mandioca', section: 'Grãos e cereais', taco: 121, units: { colher_sopa: 10 }, price: 9 },

  // ------------------------------------------------------------------ Leguminosas
  { id: 'feijao-carioca', name: 'Feijão-carioca (cru)', section: 'Grãos e cereais', taco: 562, units: { xicara: 180 }, price: 9, aliases: ['feijão'] },
  { id: 'feijao-preto', name: 'Feijão-preto (cru)', section: 'Grãos e cereais', taco: 568, units: { xicara: 180 }, price: 10, aliases: ['feijão'] },
  { id: 'lentilha', name: 'Lentilha (crua)', section: 'Grãos e cereais', taco: 578, units: { xicara: 190 }, price: 16 },
  { id: 'grao-de-bico', name: 'Grão-de-bico (cru)', section: 'Grãos e cereais', taco: 575, units: { xicara: 200 }, price: 18, aliases: ['grão de bico'] },
  {
    id: 'grao-de-bico-cozido', name: 'Grão-de-bico cozido', section: 'Grãos e cereais', units: { xicara: 160, lata: 240 }, price: 22, aliases: ['grão de bico', 'grão-de-bico'],
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 16057 — Chickpeas, mature seeds, cooked, boiled, without salt', kcal: 164, p: 8.9, c: 27.4, f: 2.6, fiber: 7.6 },
  },
  { id: 'tofu', name: 'Tofu', section: 'Ovos e laticínios', taco: 584, price: 35, allergens: ['soja'], aliases: ['queijo de soja'] },
  { id: 'ervilha', name: 'Ervilha em conserva (drenada)', section: 'Mercearia', taco: 560, units: { colher_sopa: 15, lata: 130 }, price: 22 },
  { id: 'milho-verde', name: 'Milho verde em conserva (drenado)', section: 'Mercearia', taco: 45, units: { colher_sopa: 15, lata: 170 }, price: 20, aliases: ['milho'] },

  // ------------------------------------------------------------------ Hortifrúti — legumes e verduras
  { id: 'abobora-cabotia', name: 'Abóbora cabotiá', section: 'Hortifrúti', taco: 65, price: 5, aliases: ['abóbora', 'abóbora japonesa'] },
  { id: 'abobrinha', name: 'Abobrinha italiana', section: 'Hortifrúti', taco: 71, units: { un: 250 }, price: 6 },
  { id: 'alface', name: 'Alface crespa', section: 'Hortifrúti', taco: 78, units: { un: 300, xicara: 35 }, price: 14, aliases: ['folhas', 'salada'] },
  { id: 'rucula', name: 'Rúcula', section: 'Hortifrúti', taco: 152, units: { maco: 100, xicara: 20 }, price: 30 },
  { id: 'alho', name: 'Alho', section: 'Hortifrúti', taco: 82, units: { dente: 4 }, price: 30 },
  { id: 'batata-doce', name: 'Batata-doce', section: 'Hortifrúti', taco: 89, units: { un: 200 }, price: 6 },
  { id: 'batata', name: 'Batata inglesa', section: 'Hortifrúti', taco: 92, units: { un: 150 }, price: 6, aliases: ['batata inglesa'] },
  { id: 'mandioca', name: 'Mandioca', section: 'Hortifrúti', taco: 130, price: 6, aliases: ['aipim', 'macaxeira'] },
  { id: 'mandioquinha', name: 'Mandioquinha', section: 'Hortifrúti', taco: 87, units: { un: 100 }, price: 14, aliases: ['batata-baroa', 'batata baroa'] },
  { id: 'berinjela', name: 'Berinjela', section: 'Hortifrúti', taco: 96, units: { un: 250 }, price: 7 },
  { id: 'beterraba', name: 'Beterraba', section: 'Hortifrúti', taco: 98, units: { un: 150 }, price: 6 },
  { id: 'brocolis', name: 'Brócolis', section: 'Hortifrúti', taco: 101, units: { xicara: 90 }, price: 15 },
  { id: 'cebola', name: 'Cebola', section: 'Hortifrúti', taco: 107, units: { un: 110 }, price: 5 },
  { id: 'cebolinha', name: 'Cebolinha', section: 'Temperos', taco: 108, units: { colher_sopa: 4, maco: 50 }, price: 40, aliases: ['cheiro-verde'] },
  { id: 'salsinha', name: 'Salsinha', section: 'Temperos', taco: 153, units: { colher_sopa: 4, maco: 50 }, price: 40, aliases: ['salsa', 'cheiro-verde'] },
  {
    id: 'coentro', name: 'Coentro fresco', section: 'Temperos', units: { colher_sopa: 4, maco: 50 }, price: 40,
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 11165 — Coriander (cilantro) leaves, raw', kcal: 23, p: 2.1, c: 3.7, f: 0.5, fiber: 2.8 },
  },
  { id: 'manjericao', name: 'Manjericão fresco', section: 'Temperos', taco: 133, units: { colher_sopa: 3, maco: 40 }, price: 60 },
  { id: 'cenoura', name: 'Cenoura', section: 'Hortifrúti', taco: 110, units: { un: 120 }, price: 5 },
  { id: 'chuchu', name: 'Chuchu', section: 'Hortifrúti', taco: 113, units: { un: 250 }, price: 5 },
  { id: 'couve', name: 'Couve-manteiga', section: 'Hortifrúti', taco: 115, units: { maco: 200, xicara: 30 }, price: 20, aliases: ['couve'] },
  { id: 'couve-flor', name: 'Couve-flor', section: 'Hortifrúti', taco: 117, units: { xicara: 100 }, price: 12 },
  { id: 'espinafre', name: 'Espinafre', section: 'Hortifrúti', taco: 119, units: { xicara: 30, maco: 200 }, price: 25 },
  { id: 'pepino', name: 'Pepino', section: 'Hortifrúti', taco: 142, units: { un: 200 }, price: 6 },
  { id: 'pimentao-vermelho', name: 'Pimentão vermelho', section: 'Hortifrúti', taco: 145, units: { un: 150 }, price: 14, aliases: ['pimentão'] },
  { id: 'pimentao-verde', name: 'Pimentão verde', section: 'Hortifrúti', taco: 144, units: { un: 150 }, price: 9, aliases: ['pimentão'] },
  { id: 'repolho', name: 'Repolho', section: 'Hortifrúti', taco: 149, units: { xicara: 70 }, price: 5 },
  { id: 'tomate', name: 'Tomate', section: 'Hortifrúti', taco: 157, units: { un: 100 }, price: 8 },
  { id: 'vagem', name: 'Vagem', section: 'Hortifrúti', taco: 162, price: 12 },
  {
    id: 'cogumelo', name: 'Cogumelo champignon fresco', section: 'Hortifrúti', price: 40, aliases: ['champignon', 'cogumelo'],
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 11260 — Mushrooms, white, raw', kcal: 22, p: 3.1, c: 3.3, f: 0.3, fiber: 1 },
  },
  {
    id: 'gengibre', name: 'Gengibre fresco', section: 'Temperos', units: { colher_cha: 3 }, price: 25,
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 11216 — Ginger root, raw', kcal: 80, p: 1.8, c: 17.8, f: 0.8, fiber: 2 },
  },

  // ------------------------------------------------------------------ Hortifrúti — frutas
  { id: 'abacate', name: 'Abacate', section: 'Hortifrúti', taco: 163, units: { colher_sopa: 20 }, price: 10 },
  { id: 'abacaxi', name: 'Abacaxi', section: 'Hortifrúti', taco: 164, units: { fatia: 75 }, price: 6 },
  { id: 'acai', name: 'Polpa de açaí (sem açúcar)', section: 'Congelados', taco: 168, units: { un: 100 }, price: 30, aliases: ['açaí'] },
  { id: 'banana', name: 'Banana-prata', plural: 'Bananas-prata', section: 'Hortifrúti', taco: 182, units: { un: 70 }, price: 7, aliases: ['banana'] },
  { id: 'limao', name: 'Suco de limão', section: 'Hortifrúti', taco: 219, units: { colher_sopa: 15, colher_cha: 5, un: 30 }, price: 6, aliases: ['limão'] },
  { id: 'maca', name: 'Maçã fuji', section: 'Hortifrúti', taco: 222, units: { un: 130 }, price: 10, aliases: ['maçã'] },
  { id: 'mamao', name: 'Mamão papaia', section: 'Hortifrúti', taco: 226, units: { un: 300 }, price: 6, aliases: ['mamão'] },
  { id: 'manga', name: 'Manga palmer', section: 'Hortifrúti', taco: 229, units: { un: 300 }, price: 7, aliases: ['manga'] },
  { id: 'maracuja', name: 'Polpa de maracujá', section: 'Congelados', taco: 233, units: { un: 100 }, price: 15, aliases: ['maracujá'] },
  { id: 'morango', name: 'Morango', section: 'Hortifrúti', taco: 239, units: { un: 12, xicara: 150 }, price: 25 },
  { id: 'laranja-suco', name: 'Suco de laranja natural', section: 'Hortifrúti', taco: 215, price: 6, aliases: ['laranja'] },

  // ------------------------------------------------------------------ Carnes e aves
  { id: 'frango-peito', name: 'Peito de frango sem pele', section: 'Carnes e aves', taco: 409, price: 22, flags: ['aves', 'origem_animal'], noFiber: true, aliases: ['frango', 'peito de frango'] },
  { id: 'frango-sobrecoxa', name: 'Sobrecoxa de frango sem pele', section: 'Carnes e aves', taco: 414, price: 20, flags: ['aves', 'origem_animal'], noFiber: true, aliases: ['frango', 'sobrecoxa'] },
  { id: 'linguica-frango', name: 'Linguiça de frango', section: 'Carnes e aves', taco: 418, price: 24, flags: ['aves', 'origem_animal'], noFiber: true, aliases: ['linguiça'] },
  { id: 'patinho', name: 'Patinho bovino', section: 'Carnes e aves', taco: 376, price: 45, flags: ['carne_vermelha', 'origem_animal'], noFiber: true, aliases: ['carne', 'carne moída', 'patinho moído'] },
  { id: 'musculo', name: 'Músculo bovino', section: 'Carnes e aves', taco: 372, price: 38, flags: ['carne_vermelha', 'origem_animal'], noFiber: true, aliases: ['carne'] },
  { id: 'alcatra', name: 'Miolo de alcatra', section: 'Carnes e aves', taco: 369, price: 55, flags: ['carne_vermelha', 'origem_animal'], noFiber: true, aliases: ['carne', 'bife'] },
  { id: 'lombo-porco', name: 'Lombo suíno', section: 'Carnes e aves', taco: 433, price: 28, flags: ['porco', 'carne_vermelha', 'origem_animal'], noFiber: true, aliases: ['porco', 'lombo'] },

  // ------------------------------------------------------------------ Peixes
  {
    id: 'tilapia', name: 'Filé de tilápia', section: 'Peixes', price: 48, allergens: ['peixe'], flags: ['peixe', 'origem_animal'], noFiber: true, aliases: ['peixe', 'tilápia'],
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 15261 — Fish, tilapia, raw', kcal: 96, p: 20.1, c: 0, f: 1.7, fiber: 0 },
  },
  { id: 'pescada', name: 'Filé de pescada', section: 'Peixes', taco: 307, price: 38, allergens: ['peixe'], flags: ['peixe', 'origem_animal'], noFiber: true, aliases: ['peixe'] },
  { id: 'salmao', name: 'Salmão sem pele', section: 'Peixes', taco: 316, price: 95, allergens: ['peixe'], flags: ['peixe', 'origem_animal'], noFiber: true, aliases: ['peixe'] },
  {
    id: 'atum-agua', name: 'Atum em água (drenado)', section: 'Mercearia', units: { lata: 120 }, price: 70, allergens: ['peixe'], flags: ['peixe', 'origem_animal'], noFiber: true, aliases: ['atum', 'peixe'],
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 15121 — Fish, tuna, light, canned in water, drained solids', kcal: 116, p: 25.5, c: 0, f: 0.8, fiber: 0 },
  },
  { id: 'camarao', name: 'Camarão limpo', section: 'Peixes', taco: 285, price: 75, allergens: ['crustaceos'], flags: ['frutos_do_mar', 'origem_animal'], noFiber: true },

  // ------------------------------------------------------------------ Ovos e laticínios
  { id: 'ovo', name: 'Ovo', plural: 'Ovos', section: 'Ovos e laticínios', taco: 489, units: { un: 50 }, price: 20, allergens: ['ovo'], flags: ['ovo', 'origem_animal'], noFiber: true, aliases: ['ovos'] },
  {
    id: 'leite-desnatado', name: 'Leite desnatado', section: 'Ovos e laticínios', units: { ml: 1.03, xicara: 240 }, price: 5.5, allergens: ['leite'], flags: ['lactose', 'origem_animal'], noFiber: true, aliases: ['leite'],
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 01085 — Milk, nonfat, fluid (TACO 4ª ed. sem dados de energia para leite fluido)', kcal: 34, p: 3.4, c: 5, f: 0.1, fiber: 0 },
  },
  {
    id: 'leite-integral', name: 'Leite integral', section: 'Ovos e laticínios', units: { ml: 1.03, xicara: 240 }, price: 5.5, allergens: ['leite'], flags: ['lactose', 'origem_animal'], noFiber: true, aliases: ['leite'],
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 01077 — Milk, whole, 3.25% milkfat (TACO 4ª ed. sem dados de energia para leite fluido)', kcal: 61, p: 3.2, c: 4.8, f: 3.3, fiber: 0 },
  },
  { id: 'leite-po-desnatado', name: 'Leite em pó desnatado', section: 'Ovos e laticínios', taco: 456, units: { colher_sopa: 8 }, price: 60, allergens: ['leite'], flags: ['lactose', 'origem_animal'], noFiber: true },
  { id: 'iogurte-natural', name: 'Iogurte natural integral', section: 'Ovos e laticínios', taco: 448, units: { un: 170, colher_sopa: 20 }, price: 15, allergens: ['leite'], flags: ['lactose', 'origem_animal'], noFiber: true, aliases: ['iogurte'] },
  { id: 'iogurte-desnatado', name: 'Iogurte natural desnatado', section: 'Ovos e laticínios', taco: 449, units: { un: 170, colher_sopa: 20 }, price: 15, allergens: ['leite'], flags: ['lactose', 'origem_animal'], noFiber: true, aliases: ['iogurte'] },
  { id: 'queijo-minas', name: 'Queijo minas frescal', section: 'Ovos e laticínios', taco: 461, units: { fatia: 30 }, price: 45, allergens: ['leite'], flags: ['lactose', 'origem_animal'], noFiber: true, aliases: ['queijo'] },
  { id: 'mussarela', name: 'Muçarela', section: 'Ovos e laticínios', taco: 463, units: { fatia: 15 }, price: 50, allergens: ['leite'], flags: ['lactose', 'origem_animal'], noFiber: true, aliases: ['queijo', 'mussarela'] },
  { id: 'parmesao', name: 'Queijo parmesão ralado', section: 'Ovos e laticínios', taco: 464, units: { colher_sopa: 6 }, price: 90, allergens: ['leite'], flags: ['lactose', 'origem_animal'], noFiber: true, aliases: ['queijo', 'parmesão'] },
  { id: 'requeijao', name: 'Requeijão cremoso', section: 'Ovos e laticínios', taco: 468, units: { colher_sopa: 15, colher_cha: 5 }, price: 38, allergens: ['leite'], flags: ['lactose', 'origem_animal'], noFiber: true },
  { id: 'ricota', name: 'Ricota', section: 'Ovos e laticínios', taco: 469, units: { colher_sopa: 20 }, price: 30, allergens: ['leite'], flags: ['lactose', 'origem_animal'], noFiber: true, aliases: ['queijo'] },
  {
    id: 'cottage', name: 'Queijo cottage', section: 'Ovos e laticínios', units: { colher_sopa: 20 }, price: 55, allergens: ['leite'], flags: ['lactose', 'origem_animal'], noFiber: true, aliases: ['queijo'],
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 01016 — Cheese, cottage, lowfat, 2% milkfat', kcal: 81, p: 10.5, c: 4.8, f: 2.3, fiber: 0 },
  },
  { id: 'creme-leite', name: 'Creme de leite', section: 'Ovos e laticínios', taco: 447, units: { colher_sopa: 15, lata: 200 }, price: 30, allergens: ['leite'], flags: ['lactose', 'origem_animal'], noFiber: true },
  { id: 'manteiga', name: 'Manteiga', section: 'Ovos e laticínios', taco: 261, units: { colher_cha: 5, colher_sopa: 12 }, price: 60, allergens: ['leite'], flags: ['lactose', 'origem_animal'], noFiber: true },
  {
    id: 'whey', name: 'Whey protein (sem sabor ou baunilha)', section: 'Mercearia', units: { colher_sopa: 10, un: 30 }, price: 130, allergens: ['leite'], flags: ['lactose', 'origem_animal'], noFiber: true, aliases: ['proteína', 'whey'],
    manual: { source: 'rotulo', ref: 'Média de rótulos de whey protein concentrado (80%) — varia por marca', kcal: 400, p: 78, c: 10, f: 6, fiber: 0 },
  },

  // ------------------------------------------------------------------ Gorduras
  { id: 'azeite', name: 'Azeite de oliva extravirgem', section: 'Mercearia', taco: 260, units: { ml: 0.92, colher_sopa: 13, colher_cha: 4.5 }, price: 55, noFiber: true },
  { id: 'oleo', name: 'Óleo vegetal', section: 'Mercearia', taco: 272, units: { ml: 0.92, colher_sopa: 13, colher_cha: 4.5 }, price: 9, noFiber: true, allergens: ['soja'] },

  // ------------------------------------------------------------------ Oleaginosas e sementes
  { id: 'amendoim', name: 'Amendoim torrado', section: 'Mercearia', taco: 558, units: { colher_sopa: 10 }, price: 28, allergens: ['amendoim'] },
  {
    id: 'pasta-amendoim', name: 'Pasta de amendoim integral', section: 'Mercearia', units: { colher_sopa: 15, colher_cha: 5 }, price: 45, allergens: ['amendoim'], aliases: ['manteiga de amendoim'],
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 16398 — Peanut butter, smooth style, without salt', kcal: 588, p: 25.1, c: 20, f: 50.4, fiber: 6 },
  },
  { id: 'castanha-para', name: 'Castanha-do-pará', section: 'Mercearia', taco: 589, units: { un: 4 }, price: 120, allergens: ['castanhas'], aliases: ['castanha', 'castanha-do-brasil'] },
  { id: 'castanha-caju', name: 'Castanha de caju', section: 'Mercearia', taco: 588, units: { colher_sopa: 10 }, price: 100, allergens: ['castanhas'], aliases: ['castanha', 'caju'] },
  { id: 'amendoa', name: 'Amêndoa', section: 'Mercearia', taco: 587, units: { colher_sopa: 10 }, price: 110, allergens: ['castanhas'] },
  { id: 'nozes', name: 'Nozes', section: 'Mercearia', taco: 597, units: { colher_sopa: 8 }, price: 110, allergens: ['castanhas'], aliases: ['noz'] },
  { id: 'gergelim', name: 'Gergelim', section: 'Mercearia', taco: 593, units: { colher_sopa: 9, colher_cha: 3 }, price: 40, allergens: ['gergelim'] },
  { id: 'linhaca', name: 'Linhaça', section: 'Mercearia', taco: 594, units: { colher_sopa: 10 }, price: 25 },
  {
    id: 'chia', name: 'Chia', section: 'Mercearia', units: { colher_sopa: 10, colher_cha: 3.5 }, price: 50,
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 12006 — Seeds, chia seeds, dried', kcal: 486, p: 16.5, c: 42.1, f: 30.7, fiber: 34.4 },
  },
  { id: 'coco-ralado', name: 'Coco fresco ralado', section: 'Mercearia', taco: 590, units: { colher_sopa: 7 }, price: 40, aliases: ['coco'] },
  { id: 'leite-coco', name: 'Leite de coco', section: 'Mercearia', taco: 523, units: { ml: 1, colher_sopa: 15 }, price: 22, aliases: ['coco'] },

  // ------------------------------------------------------------------ Doces e confeitaria
  {
    id: 'cacau-po', name: 'Cacau em pó 100%', section: 'Mercearia', units: { colher_sopa: 6, colher_cha: 2 }, price: 80, aliases: ['cacau', 'chocolate'],
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 19165 — Cocoa, dry powder, unsweetened', kcal: 228, p: 19.6, c: 57.9, f: 13.7, fiber: 37 },
  },
  { id: 'chocolate-meio-amargo', name: 'Chocolate meio amargo', section: 'Mercearia', taco: 498, price: 90, allergens: ['leite', 'soja'], flags: ['lactose', 'origem_animal'], aliases: ['chocolate'] },
  { id: 'mel', name: 'Mel', section: 'Mercearia', taco: 507, units: { colher_sopa: 20, colher_cha: 7 }, price: 40, flags: ['mel', 'origem_animal'], noFiber: true },
  { id: 'acucar-mascavo', name: 'Açúcar mascavo', section: 'Mercearia', taco: 493, units: { colher_sopa: 12, colher_cha: 4 }, price: 15, noFiber: true },
  { id: 'fermento', name: 'Fermento químico em pó', section: 'Mercearia', taco: 513, units: { colher_cha: 4, colher_sopa: 12 }, price: 45, noFiber: true },
  {
    id: 'gelatina-sem-sabor', name: 'Gelatina incolor sem sabor', section: 'Mercearia', units: { envelope: 12 }, price: 160, flags: ['gelatina', 'origem_animal'], noFiber: true, aliases: ['gelatina'],
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 19177 — Gelatins, dry powder, unsweetened', kcal: 335, p: 85.6, c: 0, f: 0.1, fiber: 0 },
  },
  {
    id: 'essencia-baunilha', name: 'Essência de baunilha', section: 'Mercearia', units: { colher_cha: 4 }, price: 80,
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 02050 — Vanilla extract', kcal: 288, p: 0.1, c: 12.7, f: 0.1, fiber: 0 },
  },

  // ------------------------------------------------------------------ Molhos e conservas
  { id: 'extrato-tomate', name: 'Extrato de tomate', section: 'Mercearia', taco: 158, units: { colher_sopa: 18 }, price: 22 },
  { id: 'molho-tomate', name: 'Molho de tomate pronto', section: 'Mercearia', taco: 159, units: { xicara: 240, colher_sopa: 15 }, price: 12 },
  { id: 'shoyu', name: 'Shoyu', section: 'Mercearia', taco: 518, units: { colher_sopa: 16, colher_cha: 5 }, price: 30, allergens: ['soja', 'gluten'], noFiber: true, aliases: ['molho de soja'] },
  {
    id: 'mostarda', name: 'Mostarda amarela', section: 'Mercearia', units: { colher_cha: 5, colher_sopa: 15 }, price: 25,
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 02046 — Mustard, prepared, yellow', kcal: 60, p: 3.7, c: 5.8, f: 3.3, fiber: 4 },
  },
  {
    id: 'vinagre', name: 'Vinagre', section: 'Mercearia', units: { colher_sopa: 15 }, price: 8, noFiber: true,
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 02048 — Vinegar, cider', kcal: 21, p: 0, c: 0.9, f: 0, fiber: 0 },
  },
  { id: 'azeitona', name: 'Azeitona verde', section: 'Mercearia', taco: 521, units: { un: 4 }, price: 35 },

  // ------------------------------------------------------------------ Temperos secos
  {
    id: 'canela', name: 'Canela em pó', section: 'Temperos', units: { colher_cha: 2.6, pitada: 0.5 }, price: 120,
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 02010 — Spices, cinnamon, ground', kcal: 247, p: 4, c: 80.6, f: 1.2, fiber: 53.1 },
  },
  {
    id: 'oregano', name: 'Orégano seco', section: 'Temperos', units: { colher_cha: 1, pitada: 0.3 }, price: 100,
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 02027 — Spices, oregano, dried', kcal: 265, p: 9, c: 68.9, f: 4.3, fiber: 42.5 },
  },
  {
    id: 'curcuma', name: 'Cúrcuma (açafrão-da-terra)', section: 'Temperos', units: { colher_cha: 3 }, price: 80, aliases: ['açafrão'],
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 02043 — Spices, turmeric, ground', kcal: 312, p: 9.7, c: 67.1, f: 3.3, fiber: 22.7 },
  },
  {
    id: 'paprica', name: 'Páprica defumada', section: 'Temperos', units: { colher_cha: 2.3 }, price: 80, aliases: ['páprica'],
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 02028 — Spices, paprika', kcal: 282, p: 14.1, c: 54, f: 12.9, fiber: 34.9 },
  },
  {
    id: 'cominho', name: 'Cominho em pó', section: 'Temperos', units: { colher_cha: 2 }, price: 80,
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 02014 — Spices, cumin seed', kcal: 375, p: 17.8, c: 44.2, f: 22.3, fiber: 10.5 },
  },
  {
    id: 'curry', name: 'Curry em pó', section: 'Temperos', units: { colher_cha: 2 }, price: 90,
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 02015 — Spices, curry powder', kcal: 325, p: 14.3, c: 55.8, f: 14, fiber: 53.2 },
  },
  {
    id: 'alecrim', name: 'Alecrim fresco', section: 'Temperos', units: { colher_sopa: 2 }, price: 80,
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 02063 — Rosemary, fresh', kcal: 131, p: 3.3, c: 20.7, f: 5.9, fiber: 14.1 },
  },
  {
    id: 'hortela', name: 'Hortelã fresca', section: 'Temperos', units: { colher_sopa: 2 }, price: 60, aliases: ['menta'],
    manual: { source: 'usda', ref: 'USDA FDC SR Legacy 02064 — Peppermint, fresh', kcal: 70, p: 3.8, c: 14.9, f: 0.9, fiber: 8 },
  },
];
