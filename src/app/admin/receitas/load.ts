import 'server-only';
import { createClient } from '@/lib/supabase/server';

export async function loadIngredientOptions() {
  const db = await createClient();
  const { data } = await db.from('ingredients').select('id, name, unit_grams').order('name');
  return (data ?? []).map((i) => ({ id: i.id, name: i.name, units: Object.keys((i.unit_grams ?? {}) as Record<string, number>) }));
}
