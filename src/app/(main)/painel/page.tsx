import { ArrowRight, CalendarDays, Dices, Heart, History, Sparkles, Wallet, Zap } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { RecipeCard } from '@/components/recipe/RecipeCard';
import { buttonClass } from '@/components/ui/Button';
import { SectionTitle } from '@/components/ui/Card';
import { FormMessage } from '@/components/ui/Field';
import { dislikeNote, recommend, type Evaluation } from '@/lib/domain/recommend';
import { formatBRL } from '@/lib/domain/units';
import { getHomeContent } from '@/lib/catalog';
import { getMemberContext, occasionNow } from '@/lib/member';

export const metadata: Metadata = { title: 'Seu painel', robots: { index: false } };

function Row({ items }: { items: Evaluation[] }) {
  return (
    <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:thin] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
      {items.map((e) => (
        <RecipeCard key={e.recipe.id} recipe={e.recipe} score={e.score} reason={dislikeNote(e)} className="w-72 shrink-0 snap-start sm:w-auto" />
      ))}
    </div>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<{ bemvindo?: string; senha?: string }> }) {
  const sp = await searchParams;
  const { viewer, prefs, recipes, ingredientMap, byId, db, recentlyCooked } = await getMemberContext('/painel');
  const now = occasionNow();

  const forYou = recommend(recipes, prefs, ingredientMap, { recentlyCooked, limit: 8 });
  const today = recommend(recipes.filter((r) => r.occasions.includes(now.occasion)), prefs, ingredientMap, { occasion: now.occasion, recentlyCooked, limit: 4 });
  const budgetCap = prefs.budget_max ?? 5;
  const cheap = recommend(recipes.filter((r) => r.nutrition.costComplete && r.nutrition.cost <= budgetCap), prefs, ingredientMap, { limit: 4 });
  const quick = recommend(recipes.filter((r) => r.active_minutes <= 15), prefs, ingredientMap, { limit: 4 });

  const [favs, views] = await Promise.all([
    db.from('favorites').select('recipe_id').eq('user_id', viewer.id).order('created_at', { ascending: false }).limit(4),
    db.from('recipe_views').select('recipe_id, viewed_at').eq('user_id', viewer.id).order('viewed_at', { ascending: false }).limit(20),
  ]);
  const favRecipes = (favs.data ?? []).map((f) => byId.get(f.recipe_id)).filter((r) => r != null);
  const recentIds = [...new Set((views.data ?? []).map((v) => v.recipe_id))].slice(0, 4);
  const recent = recentIds.map((id) => byId.get(id)).filter((r) => r != null);
  const first = viewer.name.split(' ')[0];
  const { announcement } = await getHomeContent();

  return (
    <div className="container-page py-10">
      {sp.bemvindo && <div className="mb-6"><FormMessage success="Preferências salvas! Estas são as receitas que mais combinam com você." /></div>}
      {sp.senha && <div className="mb-6"><FormMessage success="Senha atualizada com sucesso." /></div>}

      {announcement && <p className="mb-6 rounded-2xl bg-lime-100 px-5 py-3 text-sm font-medium text-forest-900">{announcement}</p>}
      <div className="relative overflow-hidden rounded-[2rem] bg-forest-950 p-8 text-cream sm:p-10">
        <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-lime-400/20 blur-2xl" />
        <p className="text-sm text-cream/60">Olá, {first}</p>
        <h1 className="mt-2 max-w-xl text-4xl sm:text-5xl">Feito especialmente para você</h1>
        <p className="mt-3 max-w-xl text-cream/70">
          Recomendações calculadas com suas preferências. {forYou.blockedCount > 0 && `${forYou.blockedCount} receitas ficam de fora por alergias, restrições ou ingredientes evitados.`}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="/surpreenda-me" className={buttonClass('lime', 'lg')}><Dices className="size-5" />Surpreenda-me</a>
          <Link href="/planejamento" className={buttonClass('ghost', 'lg', 'text-cream hover:bg-cream/10')}><CalendarDays className="size-5" />Planejar a semana</Link>
        </div>
      </div>

      <section className="mt-14">
        <SectionTitle eyebrow="Recomendadas" title="As mais compatíveis com você" action={<Link href="/receitas" className={buttonClass('ghost', 'sm')}>Ver catálogo <ArrowRight className="size-4" /></Link>} />
        {forYou.explanation && <p className="mb-4 rounded-2xl bg-honey-100 px-4 py-3 text-sm text-cacao-600">{forYou.explanation}</p>}
        <Row items={forYou.items} />
      </section>

      {today.items.length > 0 && (
        <section className="mt-14">
          <SectionTitle eyebrow={<span className="inline-flex items-center gap-1"><Sparkles className="size-3.5" />Sugestões de hoje</span>} title={`Para o seu ${now.label}`} action={<a href={`/surpreenda-me?ocasiao=${now.occasion}`} className={buttonClass('ghost', 'sm')}><Dices className="size-4" />Sortear</a>} />
          <Row items={today.items} />
        </section>
      )}

      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <section>
          <SectionTitle title="Econômicas" description={`Até ${formatBRL(budgetCap)} por porção.`} action={<Link href={`/receitas?custo=${Math.ceil(budgetCap)}`} className={buttonClass('ghost', 'sm')}><Wallet className="size-4" />Mais</Link>} />
          <div className="grid gap-4 sm:grid-cols-2">{cheap.items.map((e) => <RecipeCard key={e.recipe.id} recipe={e.recipe} score={e.score} reason={dislikeNote(e)} />)}</div>
        </section>
        <section>
          <SectionTitle title="Rápidas" description="Até 15 minutos de preparo e fogo." action={<Link href="/receitas?tempo=15" className={buttonClass('ghost', 'sm')}><Zap className="size-4" />Mais</Link>} />
          <div className="grid gap-4 sm:grid-cols-2">{quick.items.map((e) => <RecipeCard key={e.recipe.id} recipe={e.recipe} score={e.score} reason={dislikeNote(e)} />)}</div>
        </section>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <section>
          <SectionTitle title="Favoritas" action={<Link href="/favoritos" className={buttonClass('ghost', 'sm')}><Heart className="size-4" />Todas</Link>} />
          {favRecipes.length ? <div className="grid gap-4 sm:grid-cols-2">{favRecipes.map((r) => <RecipeCard key={r.id} recipe={r} />)}</div> : <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">Toque em Favoritar numa receita para guardá-la aqui.</p>}
        </section>
        <section>
          <SectionTitle title="Vistas recentemente" action={<Link href="/historico" className={buttonClass('ghost', 'sm')}><History className="size-4" />Histórico</Link>} />
          {recent.length ? <div className="grid gap-4 sm:grid-cols-2">{recent.map((r) => <RecipeCard key={r.id} recipe={r} />)}</div> : <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">As receitas que você abrir aparecem aqui.</p>}
        </section>
      </div>

      <section className="mt-14 grid gap-4 sm:grid-cols-3">
        {[
          { href: '/tenho-em-casa', t: 'Tenho esses ingredientes', d: 'Diga o que tem em casa e veja o que dá para fazer.' },
          { href: '/assistente', t: 'Assistente de receitas', d: 'Peça em português: “jantar rápido com frango até R$ 10”.' },
          { href: '/comparar', t: 'Comparar receitas', d: 'Lado a lado: calorias, proteína, custo e tempo.' },
        ].map((x) => (
          <Link key={x.href} href={x.href} className="group rounded-3xl border border-line bg-paper p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
            <p className="font-display text-xl text-forest-950">{x.t}</p>
            <p className="mt-1 text-sm text-muted">{x.d}</p>
            <ArrowRight className="mt-4 size-5 text-forest-600 transition group-hover:translate-x-1" />
          </Link>
        ))}
      </section>
    </div>
  );
}
