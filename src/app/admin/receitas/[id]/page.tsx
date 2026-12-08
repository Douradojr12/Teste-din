import { notFound } from 'next/navigation';
import { FormMessage } from '@/components/ui/Field';
import { createClient } from '@/lib/supabase/server';
import { AdminTitle } from '../../ui';
import { loadIngredientOptions } from '../load';
import { RecipeForm } from '../RecipeForm';

export const metadata = { title: 'Editar receita' };

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ salvo?: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = await createClient();
  const [{ data: r }, { data: lines }, { data: steps }, { data: det }, ingredients] = await Promise.all([
    db.from('recipes').select('*').eq('id', id).maybeSingle(),
    db.from('recipe_ingredients').select('ingredient_id, quantity, unit, note, optional, group_name, position').eq('recipe_id', id).order('position'),
    db.from('recipe_steps').select('text, timer_seconds, position').eq('recipe_id', id).order('position'),
    db.from('recipe_details').select('*').eq('recipe_id', id).maybeSingle(),
    loadIngredientOptions(),
  ]);
  if (!r) notFound();
  const subs = (det?.substitutions ?? []) as { from: string; to: string; note?: string }[];
  return (
    <div className="max-w-5xl">
      <AdminTitle title={r.title} description={`Atualizada em ${new Date(r.updated_at).toLocaleString('pt-BR')}`} />
      {(await searchParams).salvo && <div className="mb-6"><FormMessage success="Receita criada." /></div>}
      <RecipeForm
        ingredients={ingredients}
        initial={{
          ...r,
          lines: (lines ?? []).map((l) => ({ ...l, quantity: Number(l.quantity) })),
          steps: (steps ?? []).map((s) => (s.timer_seconds ? `${s.text} [${Math.round(s.timer_seconds / 60)} min]` : s.text)),
          tips: det?.tips ?? [],
          substitutions: subs.map((s) => `${s.from} => ${s.to}${s.note ? ` | ${s.note}` : ''}`),
          storage: det?.storage ?? '',
          shelf_life: det?.shelf_life ?? '',
        }}
      />
    </div>
  );
}
