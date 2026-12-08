// Datas da semana do planejamento (segunda a domingo), no fuso de Brasília.

export const SLOT_OCCASIONS: Record<string, string[]> = {
  cafe: ['cafe_manha'],
  almoco: ['almoco', 'marmita', 'levar_trabalho'],
  lanche: ['cafe_tarde', 'lanche_manha', 'pre_treino', 'pos_treino'],
  jantar: ['jantar', 'marmita'],
};

/** Data local (AAAA-MM-DD) em São Paulo. */
export function todayISO(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(now);
}

export function mondayOf(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  const dow = (d.getUTCDay() + 6) % 7; // segunda = 0
  d.setUTCDate(d.getUTCDate() - dow);
  return d.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isValidISODate(s: string | undefined): s is string {
  return !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(`${s}T12:00:00Z`).getTime());
}

export function formatDayMonth(iso: string): string {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}
