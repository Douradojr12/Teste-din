import type { RecipeDef } from '../types';
import { CAFE } from './cafe';
import { PRINCIPAIS_CARNES } from './principais-carnes';
import { PRINCIPAIS_PEIXES_VEG } from './principais-peixes-veg';
import { LANCHES } from './lanches';
import { SOBREMESAS } from './sobremesas';
import { SIMPLES } from './simples';

export const RECIPES: RecipeDef[] = [
  ...CAFE,
  ...PRINCIPAIS_CARNES,
  ...PRINCIPAIS_PEIXES_VEG,
  ...LANCHES,
  ...SOBREMESAS,
  ...SIMPLES,
];
