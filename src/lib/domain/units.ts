// Conversão e exibição de quantidades.

export const UNIT_LABELS: Record<string, { one: string; many: string }> = {
  g: { one: 'g', many: 'g' },
  ml: { one: 'ml', many: 'ml' },
  un: { one: 'unidade', many: 'unidades' },
  fatia: { one: 'fatia', many: 'fatias' },
  dente: { one: 'dente', many: 'dentes' },
  colher_sopa: { one: 'colher (sopa)', many: 'colheres (sopa)' },
  colher_cha: { one: 'colher (chá)', many: 'colheres (chá)' },
  xicara: { one: 'xícara', many: 'xícaras' },
  lata: { one: 'lata', many: 'latas' },
  envelope: { one: 'envelope', many: 'envelopes' },
  maco: { one: 'maço', many: 'maços' },
  pitada: { one: 'pitada', many: 'pitadas' },
};

/** Gramas correspondentes a uma quantidade. Retorna null se a unidade não é conhecida para o ingrediente. */
export function toGrams(quantity: number, unit: string, unitGrams: Record<string, number>): number | null {
  if (unit === 'g') return quantity;
  if (unit === 'ml') return quantity * (unitGrams.ml ?? 1);
  const per = unitGrams[unit];
  if (per == null) return null;
  return quantity * per;
}

const FRACTIONS: [number, string][] = [
  [0.25, '¼'],
  [0.33, '⅓'],
  [0.5, '½'],
  [0.66, '⅔'],
  [0.75, '¾'],
];

/** Formata quantidades caseiras com frações amigáveis (1 ½ xícara). */
export function formatQuantity(q: number, unit: string): string {
  if (unit === 'g' || unit === 'ml') {
    if (q >= 1000) return `${(q / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} ${unit === 'g' ? 'kg' : 'L'}`;
    return `${Math.round(q)} ${unit}`;
  }
  const whole = Math.floor(q + 1e-9);
  const frac = q - whole;
  let fracStr = '';
  if (frac > 0.08) {
    const best = FRACTIONS.reduce((a, b) => (Math.abs(b[0] - frac) < Math.abs(a[0] - frac) ? b : a));
    if (Math.abs(best[0] - frac) < 0.09) fracStr = best[1];
    else fracStr = frac.toFixed(1).replace('0.', ',');
  }
  const num = whole > 0 ? `${whole}${fracStr ? ' ' + fracStr : ''}` : fracStr || '0';
  const label = UNIT_LABELS[unit] ?? { one: unit, many: unit };
  return `${num} ${q > 1 ? label.many : label.one}`;
}

export function formatBRL(v: number): string {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatMinutes(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
