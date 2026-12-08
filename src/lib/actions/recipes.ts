'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getViewer } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

type Result = { ok?: boolean; error?: string; favorited?: boolean };
const uuid = z.string().uuid();

async function member() {
  const v = await getViewer();
  if (!v) return { error: 'Entre na sua conta para continuar.' } as const;
  if (!v.isSubscriber) return { error: 'Recurso exclusivo para assinantes.' } as const;
  return { v } as const;
}

export async function toggleFavorite(recipeId: string): Promise<Result> {
  const m = await member();
  if ('error' in m) return { error: m.error };
  if (!uuid.safeParse(recipeId).success) return { error: 'Receita inválida.' };
  const db = await createClient();
  const { data } = await db.from('favorites').select('recipe_id').eq('user_id', m.v.id).eq('recipe_id', recipeId).maybeSingle();
  const res = data
    ? await db.from('favorites').delete().eq('user_id', m.v.id).eq('recipe_id', recipeId)
    : await db.from('favorites').insert({ user_id: m.v.id, recipe_id: recipeId });
  if (res.error) return { error: 'Não foi possível atualizar os favoritos.' };
  revalidatePath('/favoritos');
  return { ok: true, favorited: !data };
}

export async function markCooked(recipeId: string, servings: number): Promise<Result> {
  const m = await member();
  if ('error' in m) return { error: m.error };
  const parsed = z.object({ id: uuid, s: z.number().int().min(1).max(48) }).safeParse({ id: recipeId, s: servings });
  if (!parsed.success) return { error: 'Dados inválidos.' };
  const db = await createClient();
  const { error } = await db.from('cook_history').insert({ user_id: m.v.id, recipe_id: recipeId, servings });
  if (error) return { error: 'Não foi possível registrar.' };
  revalidatePath('/historico');
  return { ok: true };
}

export async function rateRecipe(recipeId: string, stars: number, comment: string, slug: string): Promise<Result> {
  const m = await member();
  if ('error' in m) return { error: m.error };
  const parsed = z.object({ id: uuid, stars: z.number().int().min(1).max(5), comment: z.string().trim().max(1000) }).safeParse({ id: recipeId, stars, comment });
  if (!parsed.success) return { error: 'Avaliação inválida.' };
  const db = await createClient();
  const { error } = await db
    .from('ratings')
    .upsert({ user_id: m.v.id, recipe_id: recipeId, stars: parsed.data.stars, comment: parsed.data.comment || null }, { onConflict: 'user_id,recipe_id' });
  if (error) return { error: 'Só é possível avaliar receitas que você marcou como preparadas.' };
  revalidatePath(`/receitas/${slug}`);
  return { ok: true };
}
