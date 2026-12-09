import type { Metadata } from 'next';
import { buildShoppingList } from '@/lib/domain/shopping';
import { byFit, evaluateRecipe } from '@/lib/domain/recommend';
import { addDays, isValidISODate, mondayOf, todayISO } from '@/lib/domain/week';
import { getMemberContext } from '@/lib/member';
import { Planner, type PlannerItem, type PlannerOption } from './Planner';

export const metadata: Metadata = { title: 'Meu planejamento', robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ semana?: string; adicionar?: string }> }) {
  const sp = await searchParams;
  const { viewer, db, recipes, byId, bySlug, ingredientMap, prefs } = await getMemberContext('/planejamento');
  const weekStart = mondayOf(isValidISODate(sp.semana) ? sp.semana : todayISO());

  const { data: plan } = await db.from('meal_plans').select('id, checked_items').eq('user_id', viewer.id).eq('week_start', weekStart).maybeSingle();
  const { data: rows } = plan ? await db.from('meal_plan_items').select('day, slot, recipe_id, servings').eq('plan_id', plan.id) : { data: [] };

  const items: PlannerItem[] = (rows ?? []).flatMap((r) => {
    const rec = byId.get(r.recipe_id);
    return rec ? [{ day: r.day, slot: r.slot, servings: r.servings, recipe: { id: rec.id, slug: rec.slug, title: rec.title, tone: rec.cover_tone, image: rec.image_url, kcal: rec.nutrition.complete ? rec.nutrition.kcal : null, protein: rec.nutrition.complete ? rec.nutrition.protein_g : null, cost: rec.nutrition.costComplete ? rec.nutrition.cost : null } }] : [];
  });

  const options: PlannerOption[] = recipes.flatMap((r) => {
    const e = evaluateRecipe(r, prefs, ingredientMap);
    if (!e.allowed) return [];
    return [{ id: r.id, slug: r.slug, title: r.title, occasions: r.occasions, score: e.score, dislikedCount: e.dislikedCount, kcal: r.nutrition.complete ? Math.round(r.nutrition.kcal) : null, cost: r.nutrition.costComplete ? r.nutrition.cost : null, minutes: r.total_minutes }];
  }).sort(byFit).map(({ dislikedCount: _d, ...o }) => o);

  const list = buildShoppingList(
    (rows ?? []).flatMap((r) => {
      const rec = byId.get(r.recipe_id);
      return rec ? [{ recipe: rec, servings: r.servings }] : [];
    }),
    ingredientMap,
  );

  const pending = sp.adicionar ? bySlug.get(sp.adicionar) : undefined;
  const pendingAllowed = pending ? options.some((o) => o.id === pending.id) : false;

  return (
    <div className="container-page py-10">
      <Planner
        weekStart={weekStart}
        prevWeek={addDays(weekStart, -7)}
        nextWeek={addDays(weekStart, 7)}
        isCurrentWeek={weekStart === mondayOf(todayISO())}
        items={items}
        options={options}
        list={list}
        checked={plan?.checked_items ?? []}
        defaultServings={prefs.default_servings}
        pendingRecipe={pending && pendingAllowed ? { id: pending.id, title: pending.title } : null}
        pendingBlocked={pending && !pendingAllowed ? pending.title : null}
      />
    </div>
  );
}
