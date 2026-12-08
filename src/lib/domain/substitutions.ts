// Substituições culinárias genéricas, revisadas, usadas pelo assistente e pela página
// "Substituição inteligente". Cada item explica o efeito na receita.
// As substituições específicas de cada receita ficam em recipe_details.substitutions.

export interface GenericSubstitution {
  ingredient: string; // termo pesquisado
  matches: string[]; // ids de ingredientes do catálogo
  options: { to: string; ratio: string; note: string; avoidsAllergens?: string[] }[];
}

export const GENERIC_SUBSTITUTIONS: GenericSubstitution[] = [
  {
    ingredient: 'leite',
    matches: ['leite-desnatado', 'leite-integral'],
    options: [
      { to: 'Bebida vegetal sem açúcar (aveia, amêndoas ou arroz)', ratio: '1:1', note: 'Funciona em vitaminas, mingaus, massas e molhos. Bebida de aveia deixa molhos mais encorpados.', avoidsAllergens: ['leite'] },
      { to: 'Água + leite em pó', ratio: '1 xícara de água + 2 colheres (sopa) de leite em pó', note: 'Mesmo sabor e mesma função; ótimo quando o leite acaba.' },
      { to: 'Iogurte natural diluído em água', ratio: '½ iogurte + ½ água', note: 'Bom em massas de bolo e panqueca; deixa levemente ácido.' },
    ],
  },
  {
    ingredient: 'ovo',
    matches: ['ovo'],
    options: [
      { to: 'Linhaça hidratada', ratio: '1 colher (sopa) de linhaça moída + 3 colheres (sopa) de água para cada ovo; descanse 10 min', note: 'Dá liga em bolos, muffins e hambúrgueres. Não serve para omeletes.', avoidsAllergens: ['ovo'] },
      { to: 'Banana amassada', ratio: '½ banana por ovo', note: 'Para receitas doces; adiciona sabor e umidade.', avoidsAllergens: ['ovo'] },
      { to: 'Tofu firme amassado', ratio: '60 g por ovo', note: 'Substitui ovos mexidos e recheios salgados.', avoidsAllergens: ['ovo'] },
    ],
  },
  {
    ingredient: 'aveia',
    matches: ['aveia'],
    options: [
      { to: 'Aveia certificada sem glúten', ratio: '1:1', note: 'Mesma função; indicada para quem tem doença celíaca.', avoidsAllergens: ['gluten'] },
      { to: 'Farinha de arroz', ratio: '1:1', note: 'Para massas de bolo e panqueca; textura mais leve.', avoidsAllergens: ['gluten'] },
      { to: 'Flocos de quinoa', ratio: '1:1', note: 'Para mingaus, overnight oats e granolas.', avoidsAllergens: ['gluten'] },
    ],
  },
  {
    ingredient: 'farinha de trigo',
    matches: ['farinha-trigo'],
    options: [
      { to: 'Aveia em flocos finos ou farinha de aveia', ratio: '1:1', note: 'Bolos mais úmidos e com mais fibras.' },
      { to: 'Farinha de arroz + amido de milho', ratio: '70% farinha de arroz + 30% amido', note: 'Opção sem glúten para bolos.', avoidsAllergens: ['gluten'] },
    ],
  },
  {
    ingredient: 'manteiga',
    matches: ['manteiga'],
    options: [
      { to: 'Azeite de oliva', ratio: '¾ da quantidade', note: 'Para salgados e refogados.', avoidsAllergens: ['leite'] },
      { to: 'Óleo de coco', ratio: '1:1', note: 'Para doces e assados.', avoidsAllergens: ['leite'] },
    ],
  },
  {
    ingredient: 'creme de leite',
    matches: ['creme-leite'],
    options: [
      { to: 'Iogurte natural', ratio: '1:1, com o fogo desligado', note: 'Mais leve e ácido; não deixe ferver para não talhar.' },
      { to: 'Leite de coco', ratio: '1:1', note: 'Opção sem lactose; muda um pouco o sabor.', avoidsAllergens: ['leite'] },
      { to: 'Ricota batida com leite', ratio: '100 g de ricota + 50 ml de leite', note: 'Cremoso e com mais proteína.' },
    ],
  },
  {
    ingredient: 'requeijão',
    matches: ['requeijao'],
    options: [
      { to: 'Ricota amassada com um fio de leite', ratio: '1:1', note: 'Menos gordura, mais proteína.' },
      { to: 'Cottage', ratio: '1:1', note: 'Textura em grãos; ótimo em recheios.' },
    ],
  },
  {
    ingredient: 'iogurte',
    matches: ['iogurte-natural', 'iogurte-desnatado'],
    options: [
      { to: 'Iogurte sem lactose', ratio: '1:1', note: 'Mesmo resultado para intolerantes à lactose.' },
      { to: 'Iogurte de coco', ratio: '1:1', note: 'Opção sem leite; sabor levemente adocicado.', avoidsAllergens: ['leite'] },
    ],
  },
  {
    ingredient: 'whey',
    matches: ['whey'],
    options: [
      { to: 'Leite em pó desnatado', ratio: '3 colheres (sopa) por dose de whey', note: 'Menos proteína por porção (cerca de metade), mas funciona em shakes e massas.' },
      { to: 'Proteína vegetal (ervilha ou arroz)', ratio: '1:1', note: 'Para quem evita leite.', avoidsAllergens: ['leite'] },
    ],
  },
  {
    ingredient: 'açúcar',
    matches: ['acucar-mascavo'],
    options: [
      { to: 'Mel', ratio: '¾ da quantidade', note: 'Reduza um pouco o líquido da receita.' },
      { to: 'Banana bem madura amassada', ratio: '1 banana para cada ½ xícara de açúcar', note: 'Adoça e deixa a massa mais úmida.' },
    ],
  },
  {
    ingredient: 'pão',
    matches: ['pao-integral', 'pao-frances'],
    options: [
      { to: 'Tapioca', ratio: '2 colheres (sopa) de goma por "fatia"', note: 'Opção sem glúten para sanduíches.', avoidsAllergens: ['gluten'] },
      { to: 'Cuscuz de milho', ratio: '1 fatia de cuscuz', note: 'Sem glúten e barato.', avoidsAllergens: ['gluten'] },
    ],
  },
  {
    ingredient: 'frango',
    matches: ['frango-peito', 'frango-sobrecoxa'],
    options: [
      { to: 'Tofu firme', ratio: '1:1', note: 'Versão vegetariana; prense para tirar água antes.' },
      { to: 'Grão-de-bico cozido', ratio: '1:1', note: 'Para ensopados, saladas e recheios.' },
      { to: 'Atum em água', ratio: '1 lata para cada 120 g de frango', note: 'Para recheios frios e sanduíches.' },
    ],
  },
  {
    ingredient: 'carne moída',
    matches: ['patinho'],
    options: [
      { to: 'Lentilha cozida', ratio: '1 xícara para cada 200 g de carne', note: 'Molhos e recheios veganos.' },
      { to: 'Frango moído', ratio: '1:1', note: 'Mais leve; tempere bem.' },
    ],
  },
  {
    ingredient: 'arroz',
    matches: ['arroz-branco', 'arroz-integral'],
    options: [
      { to: 'Couve-flor triturada ("arroz" de couve-flor)', ratio: '1 xícara cozida por xícara', note: 'Bem menos carboidrato; refogue por 5 minutos.' },
      { to: 'Quinoa', ratio: '1:1 (cozinha em 15 minutos)', note: 'Mais proteína e fibras.' },
    ],
  },
  {
    ingredient: 'amendoim',
    matches: ['amendoim', 'pasta-amendoim'],
    options: [
      { to: 'Pasta de semente de girassol', ratio: '1:1', note: 'Mesma textura para alérgicos a amendoim e castanhas.', avoidsAllergens: ['amendoim', 'castanhas'] },
      { to: 'Tahine', ratio: '1:1', note: 'Sabor mais terroso.', avoidsAllergens: ['amendoim'] },
    ],
  },
  {
    ingredient: 'castanha',
    matches: ['castanha-caju', 'castanha-para', 'amendoa', 'nozes'],
    options: [
      { to: 'Sementes de abóbora ou girassol', ratio: '1:1', note: 'Crocância parecida, sem castanhas.', avoidsAllergens: ['castanhas'] },
    ],
  },
  {
    ingredient: 'shoyu',
    matches: ['shoyu'],
    options: [{ to: 'Tamari (shoyu sem glúten)', ratio: '1:1', note: 'Mesmo sabor para quem evita glúten.', avoidsAllergens: ['gluten'] }],
  },
  {
    ingredient: 'cebola',
    matches: ['cebola'],
    options: [
      { to: 'Alho-poró', ratio: '1:1', note: 'Sabor mais suave.' },
      { to: 'Salsão (aipo) picado', ratio: '1:1', note: 'Dá base aromática sem o sabor de cebola.' },
    ],
  },
];
