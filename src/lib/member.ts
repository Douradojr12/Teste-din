import 'server-only';
import { getPreferences, requireMember } from './auth';
import { getCatalogMaps } from './catalog';
import { createClient } from './supabase/server';

/** Contexto padrão das páginas de assinantes: usuário, preferências, catálogo e preparos recentes. */
export async function getMemberContext(path: string) {
  const viewer = await requireMember(path);
  const db = await createClient();
  const [catalog, prefs, cooked] = await Promise.all([
    getCatalogMaps(),
    getPreferences(viewer.id),
    db.from('cook_history').select('recipe_id').eq('user_id', viewer.id).gte('cooked_at', new Date(Date.now() - 14 * 864e5).toISOString()),
  ]);
  return { viewer, prefs, db, ...catalog, recentlyCooked: new Set((cooked.data ?? []).map((c) => c.recipe_id)) };
}

/** Momento do dia no horário de Brasília, para as sugestões de hoje. */
export function occasionNow(date = new Date()): { occasion: string; label: string } {
  const h = Number(new Intl.DateTimeFormat('pt-BR', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Sao_Paulo' }).format(date));
  if (h < 10) return { occasion: 'cafe_manha', label: 'café da manhã' };
  if (h < 15) return { occasion: 'almoco', label: 'almoço' };
  if (h < 18) return { occasion: 'cafe_tarde', label: 'café da tarde' };
  if (h < 22) return { occasion: 'jantar', label: 'jantar' };
  return { occasion: 'ceia', label: 'ceia' };
}
