import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { RecipeCard } from '@/components/recipe/RecipeCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { getPreferences, getViewer } from '@/lib/auth';
import { getCatalogMaps } from '@/lib/catalog';
import { applyFilters, parseFilters, sortRecipes } from '@/lib/domain/filters';
import { METHODS, OCCASIONS } from '@/lib/domain/labels';
import { byFit, dislikeNote, evaluateRecipe } from '@/lib/domain/recommend';
import { FilterForm } from './FilterForm';

export const metadata: Metadata = {
  title: 'Receitas fitness',
  description: 'Receitas fitness com calorias, proteínas e custo por porção calculados. Filtre por ocasião, tempo, preparo, calorias e ingredientes.',
  alternates: { canonical: '/receitas' },
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const f = parseFilters(sp);
  const [{ recipes, categories, ingredientMap }, viewer] = await Promise.all([getCatalogMaps(), getViewer()]);
  const member = viewer?.isSubscriber && viewer.onboardingCompleted;
  const prefs = member ? await getPreferences(viewer.id) : null;

  let list = applyFilters(recipes, f, ingredientMap);
  const evals = prefs ? new Map(list.map((r) => [r.id, evaluateRecipe(r, prefs, ingredientMap, { occasion: f.occasion })])) : null;
  const showBlocked = sp.incompativeis === '1';
  let hidden = 0;
  if (evals) {
    const allowed = list.filter((r) => evals.get(r.id)!.allowed);
    hidden = list.length - allowed.length;
    if (!showBlocked) list = allowed;
  }
  list = evals && !f.sort ? [...list].sort((a, b) => byFit(evals.get(a.id)!, evals.get(b.id)!)) : sortRecipes(list, f.sort);

  const cats = categories.map((c) => ({ id: c.id, label: c.name }));
  const activeCat = categories.find((c) => c.id === f.category);
  const qs = new URLSearchParams(Object.entries(sp).filter(([k, v]) => typeof v === 'string' && k !== 'incompativeis') as [string, string][]);

  return (
    <div className="container-page py-10">
      <h1 className="text-4xl text-forest-950 sm:text-5xl">{activeCat ? activeCat.name : 'Receitas'}</h1>
      <p className="mt-2 max-w-2xl text-muted">{activeCat ? activeCat.description : 'Todas as receitas com nutrição calculada pela tabela TACO e custo estimado por porção.'}</p>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
        <Link href="/receitas" className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${!f.category ? 'bg-forest-900 text-cream' : 'bg-paper text-forest-900 hover:bg-forest-100'}`}>Todas</Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/receitas?categoria=${c.id}`} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${f.category === c.id ? 'bg-forest-900 text-cream' : 'bg-paper text-forest-900 hover:bg-forest-100'}`}>{c.name}</Link>
        ))}
      </div>

      <div className="mt-4">
        <Suspense>
          <FilterForm categories={cats} occasions={OCCASIONS.map((o) => ({ id: o.id, label: o.label }))} methods={METHODS.map((m) => ({ id: m.id, label: m.label }))} showCompat={!!evals} />
        </Suspense>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <p>{list.length} {list.length === 1 ? 'receita' : 'receitas'}</p>
        {hidden > 0 && (
          showBlocked
            ? <Link href={`/receitas${qs.size ? `?${qs}` : ''}`} className="font-semibold text-forest-700 underline">Ocultar receitas incompatíveis</Link>
            : <p>{hidden} {hidden === 1 ? 'receita oculta' : 'receitas ocultas'} por suas alergias, restrições ou ingredientes evitados. <Link href={`/receitas?${new URLSearchParams([...qs, ['incompativeis', '1']])}`} className="font-semibold text-forest-700 underline">Ver mesmo assim</Link></p>
        )}
      </div>

      {list.length ? (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((r, i) => {
            const e = evals?.get(r.id);
            return (
              <RecipeCard
                key={r.id}
                recipe={r}
                priority={i < 4}
                locked={!viewer?.isSubscriber}
                score={e?.allowed ? e.score : undefined}
                reason={e && !e.allowed ? `⚠ ${e.blockers[0]}` : e ? dislikeNote(e) : undefined}
                className={e && !e.allowed ? 'opacity-75 ring-2 ring-tomato-500/40' : undefined}
              />
            );
          })}
        </div>
      ) : (
        <EmptyState className="mt-6" title="Nenhuma receita com esses filtros" description="Tente remover algum filtro ou buscar por outro ingrediente." action={<Link href="/receitas" className="font-semibold text-forest-700 underline">Limpar filtros</Link>} />
      )}
    </div>
  );
}
