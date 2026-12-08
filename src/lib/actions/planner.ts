'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getPreferences, getViewer } from '@/lib/auth';
import { getCatalogMaps } from '@/lib/catalog';
import { recommend } from '@/lib/domain/recommend';
import { isValidISODate, mondayOf, SLOT_OCCASIONS } from '@/lib/domain/week';
import { createClient } from '@/lib/supabase/server';

type Result = { ok?: boolean; error?: string; added?: number };
const slot = z.enum(['cafe', 'almoco', 'lanche', 'jantar']);

async function ensurePlan(weekStart: string) {
  const v = await getViewer();
  if (!v?.isSubscriber) return { error: 'Recurso exclusivo para assinantes.' } as const;
  if (!isValidISODate(weekStart) || mondayOf(weekStart) !== weekStart) return { error: 'Semana inválida.' } as const;
  const db = await createClient();
  const { data: existing } = await db.from('meal_plans').select('id, checked_items').eq('user_id', v.id).eq('week_start', weekStart).maybeSingle();
  if (existing) return { v, db, plan: existing } as const;
  const { data, error } = await db.from('meal_plans').insert({ user_id: v.id, week_start: weekStart }).select('id, checked_items').single();
  if (error || !data) return { error: 'Não foi possível criar o planejamento.' } as const;
  return { v, db, plan: data } as const;
}

export async function setPlanItem(weekStart: string, day: number, slotId: string, recipeId: string, servings: number): Promise<Result> {
  const parsed = z.object({ day: z.number().int().min(0).max(6), slot, recipeId: z.string().uuid(), servings: z.number().int().min(1).max(24) }).safeParse({ day, slot: slotId, recipeId, servings });
  if (!parsed.success) return { error: 'Dados inválidos.' };
  const ctx = await ensurePlan(weekStart);
  if ('error' in ctx) return { error: ctx.error };
  const { error } = await ctx.db
    .from('meal_plan_items')
    .upsert({ plan_id: ctx.plan.id, day, slot: parsed.data.slot, recipe_id: recipeId, servings }, { onConflict: 'plan_id,day,slot' });
  if (error) return { error: 'Não foi possível salvar.' };
  revalidatePath('/planejamento');
  return { ok: true };
}

export async function removePlanItem(weekStart: string, day: number, slotId: string): Promise<Result> {
  const ctx = await ensurePlan(weekStart);
  if ('error' in ctx) return { error: ctx.error };
  const s = slot.safeParse(slotId);
  if (!s.success) return { error: 'Dados inválidos.' };
  await ctx.db.from('meal_plan_items').delete().eq('plan_id', ctx.plan.id).eq('day', day).eq('slot', s.data);
  revalidatePath('/planejamento');
  return { ok: true };
}

export async function clearWeek(weekStart: string): Promise<Result> {
  const ctx = await ensurePlan(weekStart);
  if ('error' in ctx) return { error: ctx.error };
  await ctx.db.from('meal_plan_items').delete().eq('plan_id', ctx.plan.id);
  await ctx.db.from('meal_plans').update({ checked_items: [] }).eq('id', ctx.plan.id);
  revalidatePath('/planejamento');
  return { ok: true };
}

/** Preenche os espaços vazios com receitas compatíveis, sem repetir na semana. */
export async function autoFillWeek(weekStart: string, slots: string[]): Promise<Result> {
  const ctx = await ensurePlan(weekStart);
  if ('error' in ctx) return { error: ctx.error };
  const wanted = slots.filter((s) => slot.safeParse(s).success);
  if (!wanted.length) return { error: 'Escolha ao menos uma refeição.' };
  const [{ recipes, ingredientMap }, prefs, { data: items }] = await Promise.all([
    getCatalogMaps(),
    getPreferences(ctx.v.id),
    ctx.db.from('meal_plan_items').select('day, slot, recipe_id').eq('plan_id', ctx.plan.id),
  ]);
  const used = new Set((items ?? []).map((i) => i.recipe_id));
  const filled = new Set((items ?? []).map((i) => `${i.day}-${i.slot}`));
  const rows: { plan_id: string; day: number; slot: string; recipe_id: string; servings: number }[] = [];
  for (const s of wanted) {
    const occ = SLOT_OCCASIONS[s];
    const ranked = recommend(recipes.filter((r) => r.occasions.some((o) => occ.includes(o))), prefs, ingredientMap).items;
    let k = 0;
    for (let day = 0; day < 7; day++) {
      if (filled.has(`${day}-${s}`)) continue;
      // rotaciona entre as mais compatíveis, evitando repetir
      let pick = ranked.find((e, idx) => idx >= k && !used.has(e.recipe.id));
      if (!pick) pick = ranked[day % Math.max(1, ranked.length)];
      if (!pick) break;
      k = ranked.indexOf(pick) + 1;
      used.add(pick.recipe.id);
      rows.push({ plan_id: ctx.plan.id, day, slot: s, recipe_id: pick.recipe.id, servings: prefs.default_servings });
    }
  }
  if (rows.length) {
    const { error } = await ctx.db.from('meal_plan_items').insert(rows);
    if (error) return { error: 'Não foi possível preencher a semana.' };
  }
  revalidatePath('/planejamento');
  return { ok: true, added: rows.length };
}

export async function toggleShoppingItem(weekStart: string, key: string, checked: boolean): Promise<Result> {
  const ctx = await ensurePlan(weekStart);
  if ('error' in ctx) return { error: ctx.error };
  if (key.length > 80) return { error: 'Item inválido.' };
  const set = new Set(ctx.plan.checked_items);
  if (checked) set.add(key);
  else set.delete(key);
  await ctx.db.from('meal_plans').update({ checked_items: [...set] }).eq('id', ctx.plan.id);
  return { ok: true };
}
