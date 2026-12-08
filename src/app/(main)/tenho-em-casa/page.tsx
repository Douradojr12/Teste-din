import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RecipeCard } from '@/components/recipe/RecipeCard';
import { matchPantry } from '@/lib/domain/assistant';
import { getMemberContext } from '@/lib/member';
import { PantryPicker } from './PantryPicker';

export const metadata: Metadata = { title: 'Tenho esses ingredientes', robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ i?: string }> }) {
  const sp = await searchParams;
  const { recipes, ingredientMap, ingredients, prefs } = await getMemberContext('/tenho-em-casa');
  const selected = (sp.i ?? '').split(',').filter((id) => ingredientMap.has(id)).slice(0, 30);
  const results = selected.length ? matchPantry(selected, recipes, prefs, ingredientMap) : [];
  const complete = results.filter((r) => r.missing.length === 0);
  const almost = results.filter((r) => r.missing.length > 0 && r.missing.length <= 2).slice(0, 12);
  const options = ingredients.map((i) => ({ id: i.id, name: i.name })).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  return (
    <div className="container-page py-10">
      <h1 className="text-4xl text-forest-950">Tenho esses ingredientes</h1>
      <p className="mt-2 max-w-2xl text-muted">Conte o que tem na geladeira e na despensa. Mostramos o que dá para fazer agora e o que falta pouco, só entre receitas seguras para você.</p>
      <div className="mt-6 max-w-3xl"><Suspense><PantryPicker ingredients={options} selected={selected} /></Suspense></div>

      {selected.length > 0 && (
        <>
          <section className="mt-10">
            <h2 className="text-2xl text-forest-950">Dá para fazer agora ({complete.length})</h2>
            {complete.length ? (
              <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{complete.map((r) => <RecipeCard key={r.evaluation.recipe.id} recipe={r.evaluation.recipe} score={r.evaluation.score} reason={`Usa: ${r.have.join(', ')}`} />)}</div>
            ) : (
              <p className="mt-3 text-sm text-muted">Nenhuma receita com só esses ingredientes. Veja abaixo as que faltam poucos itens.</p>
            )}
          </section>
          <section className="mt-10">
            <h2 className="text-2xl text-forest-950">Falta pouco</h2>
            {almost.length ? (
              <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{almost.map((r) => <RecipeCard key={r.evaluation.recipe.id} recipe={r.evaluation.recipe} score={r.evaluation.score} reason={`Falta: ${r.missing.join(', ')}`} />)}</div>
            ) : (
              <p className="mt-3 text-sm text-muted">Adicione mais ingredientes para ver sugestões.</p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
