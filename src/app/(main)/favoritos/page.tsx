import { Heart } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { RecipeCard } from '@/components/recipe/RecipeCard';
import { buttonClass } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { evaluateRecipe } from '@/lib/domain/recommend';
import { getMemberContext } from '@/lib/member';

export const metadata: Metadata = { title: 'Favoritos', robots: { index: false } };

export default async function Page() {
  const { viewer, db, byId, prefs, ingredientMap } = await getMemberContext('/favoritos');
  const { data } = await db.from('favorites').select('recipe_id, created_at').eq('user_id', viewer.id).order('created_at', { ascending: false });
  const list = (data ?? []).map((f) => byId.get(f.recipe_id)).filter((r) => r != null);
  return (
    <div className="container-page py-10">
      <h1 className="text-4xl text-forest-950">Favoritos</h1>
      <p className="mt-2 text-muted">{list.length} {list.length === 1 ? 'receita guardada' : 'receitas guardadas'}</p>
      {list.length ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((r) => {
            const e = evaluateRecipe(r, prefs, ingredientMap);
            return <RecipeCard key={r.id} recipe={r} score={e.allowed ? e.score : undefined} reason={e.allowed ? undefined : `⚠ ${e.blockers[0]}`} />;
          })}
        </div>
      ) : (
        <EmptyState className="mt-8" icon={<Heart />} title="Nenhum favorito ainda" description="Abra uma receita e toque em Favoritar para guardá-la aqui." action={<Link href="/painel" className={buttonClass('primary')}>Ver recomendações</Link>} />
      )}
    </div>
  );
}
