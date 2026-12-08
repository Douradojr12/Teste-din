// Tipos do conteúdo-fonte (ingredientes e receitas) usado para gerar o seed do banco.

export type Allergen =
  | 'leite'
  | 'ovo'
  | 'gluten'
  | 'amendoim'
  | 'castanhas'
  | 'peixe'
  | 'crustaceos'
  | 'soja'
  | 'gergelim';

export type DietFlag =
  | 'carne_vermelha'
  | 'porco'
  | 'aves'
  | 'peixe'
  | 'frutos_do_mar'
  | 'ovo'
  | 'lactose'
  | 'mel'
  | 'gelatina'
  | 'origem_animal';

export type ShoppingSection =
  | 'Hortifrúti'
  | 'Carnes e aves'
  | 'Peixes'
  | 'Ovos e laticínios'
  | 'Grãos e cereais'
  | 'Mercearia'
  | 'Temperos'
  | 'Congelados';

/** Unidades aceitas nas receitas. `g` e `ml` são diretas; as demais usam unit_grams. */
export type Unit =
  | 'g'
  | 'ml'
  | 'un'
  | 'fatia'
  | 'dente'
  | 'colher_sopa'
  | 'colher_cha'
  | 'xicara'
  | 'lata'
  | 'envelope'
  | 'maco'
  | 'pitada';

export interface ManualNutrients {
  source: 'usda' | 'rotulo';
  ref: string;
  kcal: number;
  p: number;
  c: number;
  f: number;
  fiber: number | null;
}

export interface IngredientDef {
  id: string;
  name: string;
  plural?: string;
  section: ShoppingSection;
  /** Número do alimento na TACO 4ª edição. */
  taco?: number;
  manual?: ManualNutrients;
  /** Gramas por unidade (ml usa densidade em g/ml). */
  units?: Partial<Record<Unit, number>>;
  /** Estimativa de preço em R$ por kg (ou por litro para líquidos). */
  price: number;
  allergens?: Allergen[];
  flags?: DietFlag[];
  aliases?: string[];
  /** true para alimentos de origem animal/gorduras: fibra ausente na TACO = 0. */
  noFiber?: boolean;
}

export type Occasion =
  | 'cafe_manha'
  | 'lanche_manha'
  | 'almoco'
  | 'cafe_tarde'
  | 'pre_treino'
  | 'pos_treino'
  | 'jantar'
  | 'ceia'
  | 'sobremesa'
  | 'levar_trabalho'
  | 'marmita';

export type Method =
  | 'frigideira'
  | 'air_fryer'
  | 'forno'
  | 'liquidificador'
  | 'panela'
  | 'micro_ondas'
  | 'sem_cozimento';

/** [ingrediente, quantidade, unidade, observação?, opções?] */
export type IngLine =
  | [string, number, Unit]
  | [string, number, Unit, string]
  | [string, number, Unit, string, { optional?: boolean; group?: string }];

/** Texto do passo, ou [texto, segundos do temporizador]. */
export type StepDef = string | [string, number];

export interface RecipeDef {
  slug: string;
  title: string;
  description: string;
  servings: number;
  prep: number;
  cook: number;
  rest?: number;
  difficulty: 'facil' | 'media' | 'dificil';
  occasions: Occasion[];
  methods: Method[];
  taste: 'doce' | 'salgado';
  complexity?: 'simples' | 'elaboradas';
  tone?: 'verde' | 'limao' | 'terra' | 'tomate' | 'cacau' | 'creme' | 'frutas';
  ingredients: IngLine[];
  /** Ingredientes "a gosto" (sal, pimenta...) — exibidos, não entram no cálculo. */
  toTaste?: string[];
  steps: StepDef[];
  utensils: string[];
  tips: string[];
  substitutions: { from: string; to: string; note?: string }[];
  storage: string;
  shelfLife: string;
  free?: boolean;
  featured?: boolean;
}
