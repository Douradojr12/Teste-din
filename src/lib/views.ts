import 'server-only';
import { createClient } from '@/lib/supabase/server';

/** Registro de visualização (alimenta o histórico e as métricas do admin). */
export async function logView(userId: string, recipeId: string) {
  const db = await createClient();
  // evita registros repetidos em sequência (recarregar a página)
  const { data } = await db.from('recipe_views').select('recipe_id, viewed_at').eq('user_id', userId).order('viewed_at', { ascending: false }).limit(1).maybeSingle();
  if (data?.recipe_id === recipeId && Date.now() - new Date(data.viewed_at).getTime() < 30 * 60 * 1000) return;
  await db.from('recipe_views').insert({ user_id: userId, recipe_id: recipeId });
}
