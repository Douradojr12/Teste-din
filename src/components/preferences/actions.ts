'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireSubscriber } from '@/lib/auth';
import { ALLERGENS, GOALS, METHODS, OCCASIONS, RESTRICTIONS } from '@/lib/domain/labels';
import { createClient } from '@/lib/supabase/server';

const ids = <T extends readonly { id: string }[]>(list: T) => z.enum(list.map((x) => x.id) as [string, ...string[]]);
const text = z.string().trim().min(1).max(60);

const schema = z.object({
  liked_ingredients: z.array(z.string().max(60)).max(200),
  disliked_ingredients: z.array(z.string().max(60)).max(200),
  avoid_ingredients: z.array(z.string().max(60)).max(200),
  custom_liked: z.array(text).max(30),
  custom_avoid: z.array(text).max(30),
  allergies: z.array(ids(ALLERGENS)),
  restrictions: z.array(ids(RESTRICTIONS)),
  taste: z.enum(['doce', 'salgado', 'ambos']),
  complexity: z.enum(['simples', 'elaboradas', 'tanto_faz']),
  goal: ids(GOALS),
  occasions: z.array(ids(OCCASIONS)),
  portion_size: z.enum(['pequena', 'media', 'grande', 'escolher']),
  default_servings: z.number().int().min(1).max(12),
  budget_min: z.number().min(0).max(500).nullable(),
  budget_max: z.number().min(0).max(500).nullable(),
  max_minutes: z.number().int().min(5).max(240).nullable(),
  methods: z.array(ids(METHODS)),
});

export type PreferencesInput = z.infer<typeof schema>;

export async function savePreferences(input: PreferencesInput): Promise<{ error?: string; ok?: boolean }> {
  const v = await requireSubscriber('/onboarding');
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { error: 'Algumas respostas estão inválidas. Revise e tente novamente.' };
  const d = parsed.data;
  if (d.budget_min != null && d.budget_max != null && d.budget_min > d.budget_max) return { error: 'O valor mínimo do orçamento é maior que o máximo.' };
  const db = await createClient();
  const { error } = await db.from('user_preferences').upsert({ user_id: v.id, ...d }, { onConflict: 'user_id' });
  if (error) return { error: 'Não foi possível salvar suas preferências.' };
  if (!v.onboardingCompleted) await db.from('profiles').update({ onboarding_completed: true }).eq('id', v.id);
  revalidatePath('/', 'layout');
  return { ok: true };
}
