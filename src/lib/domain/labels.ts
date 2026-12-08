// Rótulos e listas usados em toda a aplicação (onboarding, filtros, admin).

export const OCCASIONS = [
  { id: 'cafe_manha', label: 'Café da manhã', icon: '☕' },
  { id: 'lanche_manha', label: 'Lanche da manhã', icon: '🍎' },
  { id: 'almoco', label: 'Almoço', icon: '🍽️' },
  { id: 'cafe_tarde', label: 'Café da tarde', icon: '🥪' },
  { id: 'pre_treino', label: 'Pré-treino', icon: '⚡' },
  { id: 'pos_treino', label: 'Pós-treino', icon: '💪' },
  { id: 'jantar', label: 'Jantar', icon: '🌙' },
  { id: 'ceia', label: 'Ceia', icon: '🫖' },
  { id: 'sobremesa', label: 'Sobremesas', icon: '🍫' },
  { id: 'levar_trabalho', label: 'Levar ao trabalho', icon: '💼' },
  { id: 'marmita', label: 'Marmitas', icon: '🍱' },
] as const;
export type OccasionId = (typeof OCCASIONS)[number]['id'];

export const METHODS = [
  { id: 'frigideira', label: 'Frigideira', icon: '🍳' },
  { id: 'air_fryer', label: 'Air fryer', icon: '🌬️' },
  { id: 'forno', label: 'Forno', icon: '🔥' },
  { id: 'liquidificador', label: 'Liquidificador', icon: '🌀' },
  { id: 'panela', label: 'Panela', icon: '🥘' },
  { id: 'micro_ondas', label: 'Micro-ondas', icon: '📡' },
  { id: 'sem_cozimento', label: 'Sem cozinhar', icon: '🥗' },
] as const;
export type MethodId = (typeof METHODS)[number]['id'];

export const ALLERGENS = [
  { id: 'leite', label: 'Leite (proteína do leite)' },
  { id: 'ovo', label: 'Ovo' },
  { id: 'gluten', label: 'Glúten (trigo, aveia comum, centeio)' },
  { id: 'amendoim', label: 'Amendoim' },
  { id: 'castanhas', label: 'Castanhas e nozes' },
  { id: 'peixe', label: 'Peixe' },
  { id: 'crustaceos', label: 'Crustáceos (camarão)' },
  { id: 'soja', label: 'Soja' },
  { id: 'gergelim', label: 'Gergelim' },
] as const;
export type AllergenId = (typeof ALLERGENS)[number]['id'];

export const RESTRICTIONS = [
  { id: 'vegetariano', label: 'Vegetariano', excludesFlags: ['carne_vermelha', 'porco', 'aves', 'peixe', 'frutos_do_mar', 'gelatina'] },
  { id: 'vegano', label: 'Vegano', excludesFlags: ['origem_animal'] },
  { id: 'pescetariano', label: 'Pescetariano', excludesFlags: ['carne_vermelha', 'porco', 'aves'] },
  { id: 'sem_lactose', label: 'Sem lactose', excludesFlags: ['lactose'] },
  { id: 'sem_gluten', label: 'Sem glúten', excludesAllergens: ['gluten'] },
  { id: 'sem_carne_vermelha', label: 'Sem carne vermelha', excludesFlags: ['carne_vermelha'] },
  { id: 'sem_porco', label: 'Sem carne de porco', excludesFlags: ['porco'] },
] as const satisfies readonly {
  id: string;
  label: string;
  excludesFlags?: readonly string[];
  excludesAllergens?: readonly string[];
}[];
export type RestrictionId = (typeof RESTRICTIONS)[number]['id'];

export const GOALS = [
  { id: 'equilibrio', label: 'Ter uma alimentação mais equilibrada' },
  { id: 'proteina', label: 'Aumentar o consumo de proteínas' },
  { id: 'praticidade', label: 'Encontrar refeições práticas para a rotina' },
  { id: 'diversificar', label: 'Diversificar a alimentação' },
  { id: 'economia', label: 'Preparar refeições mais econômicas' },
  { id: 'variedade', label: 'Ter mais variedade na alimentação' },
] as const;
export type GoalId = (typeof GOALS)[number]['id'];

export const PORTIONS = [
  { id: 'pequena', label: 'Porções menores', factor: 0.75 },
  { id: 'media', label: 'Porções médias', factor: 1 },
  { id: 'grande', label: 'Porções maiores', factor: 1.35 },
  { id: 'escolher', label: 'Quero escolher a quantidade em cada receita', factor: 1 },
] as const;
export type PortionId = (typeof PORTIONS)[number]['id'];

export const BUDGETS = [
  { id: 'ate5', label: 'Até R$ 5', min: 0, max: 5 },
  { id: '5a10', label: 'R$ 5 a R$ 10', min: 5, max: 10 },
  { id: '10a15', label: 'R$ 10 a R$ 15', min: 10, max: 15 },
  { id: '15a25', label: 'R$ 15 a R$ 25', min: 15, max: 25 },
  { id: 'acima25', label: 'Acima de R$ 25', min: 25, max: null },
] as const;

export const TIMES = [
  { id: 10, label: 'Até 10 minutos' },
  { id: 20, label: 'Até 20 minutos' },
  { id: 30, label: 'Até 30 minutos' },
  { id: 45, label: 'Até 45 minutos' },
  { id: 0, label: 'Não tenho pressa' },
] as const;

export const DIFFICULTY_LABEL: Record<string, string> = {
  facil: 'Fácil',
  media: 'Média',
  dificil: 'Difícil',
};

export const CATEGORY_DEFS = [
  { id: 'cafe-da-manha', name: 'Café da manhã', description: 'Para começar o dia bem alimentado.' },
  { id: 'almoco', name: 'Almoço', description: 'Pratos completos para o meio do dia.' },
  { id: 'jantar', name: 'Jantar', description: 'Refeições leves e saborosas para a noite.' },
  { id: 'lanches', name: 'Lanches', description: 'Para a manhã, a tarde e a lancheira.' },
  { id: 'sobremesas', name: 'Sobremesas', description: 'Doces com ingredientes de verdade.' },
  { id: 'pre-treino', name: 'Pré-treino', description: 'Energia antes de treinar.' },
  { id: 'pos-treino', name: 'Pós-treino', description: 'Refeições com proteína para depois do treino.' },
  { id: 'marmitas', name: 'Marmitas', description: 'Para preparar antes e guardar.' },
  { id: 'proteicas', name: 'Proteicas', description: 'A partir de 20 g de proteína por porção, ou 30% das calorias vindas de proteína.' },
  { id: 'economicas', name: 'Econômicas', description: 'Até R$ 5 por porção, pela estimativa de preços.' },
  { id: 'rapidas', name: 'Rápidas', description: 'Prontas em até 15 minutos no total, contando preparo, cozimento e descanso.' },
  { id: 'vegetarianas', name: 'Vegetarianas', description: 'Sem carnes, aves, peixes ou gelatina.' },
  { id: 'veganas', name: 'Veganas', description: 'Sem nenhum ingrediente de origem animal.' },
] as const;

export const SLOTS = [
  { id: 'cafe', label: 'Café da manhã' },
  { id: 'almoco', label: 'Almoço' },
  { id: 'lanche', label: 'Lanche' },
  { id: 'jantar', label: 'Jantar' },
] as const;
export type SlotId = (typeof SLOTS)[number]['id'];

export const WEEKDAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

export function labelOf<T extends { id: string | number; label: string }>(list: readonly T[], id: string | number): string {
  return list.find((x) => x.id === id)?.label ?? String(id);
}
