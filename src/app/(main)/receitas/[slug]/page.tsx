import { AlertTriangle, Clock, Gauge, Lock, ShieldCheck, Snowflake, Users, Utensils, Wallet } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { NutritionPanel } from '@/components/recipe/NutritionPanel';
import { RatingForm, Stars } from '@/components/recipe/RatingForm';
import { RecipeCard } from '@/components/recipe/RecipeCard';
import { RecipeCover } from '@/components/recipe/RecipeCover';
import { RecipeInteractive, type DisplayLine } from '@/components/recipe/RecipeInteractive';
import { CompatibilityBadge } from '@/components/recipe/CompatibilityBadge';
import { buttonClass } from '@/components/ui/Button';
import { getPreferences, getViewer } from '@/lib/auth';
import { getCatalogMaps, getPremiumContent, getRatings } from '@/lib/catalog';
import { ALLERGENS, DIFFICULTY_LABEL, METHODS, OCCASIONS, labelOf } from '@/lib/domain/labels';
import { evaluateRecipe, recommend } from '@/lib/domain/recommend';
import { formatBRL, formatMinutes } from '@/lib/domain/units';
import { createClient, createPublicClient } from '@/lib/supabase/server';
import { logView } from '@/lib/views';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { bySlug } = await getCatalogMaps();
  const r = bySlug.get(slug);
  if (!r) return { title: 'Receita não encontrada' };
  const n = r.nutrition;
  const desc = `${r.description}${n.complete ? ` ${Math.round(n.kcal)} kcal e ${n.protein_g.toFixed(0)} g de proteína por porção.` : ''}`;
  return {
    title: r.title,
    description: desc,
    alternates: { canonical: `/receitas/${r.slug}` },
    openGraph: { title: r.title, description: desc, type: 'article', images: r.image_url ? [r.image_url] : undefined },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const [{ bySlug, recipes, ingredientMap, categories }, viewer] = await Promise.all([getCatalogMaps(), getViewer()]);
  const recipe = bySlug.get(slug);
  if (!recipe) notFound();

  const isMember = !!viewer?.isSubscriber;
  const prefs = isMember && viewer.onboardingCompleted ? await getPreferences(viewer.id) : null;
  const evaluation = prefs ? evaluateRecipe(recipe, prefs, ingredientMap) : null;

  const db = await createClient();
  const [premium, ratingsMap, comments, mine] = await Promise.all([
    getPremiumContent(recipe.id),
    getRatings(recipe.id),
    createPublicClient().from('ratings').select('stars, comment, created_at').eq('recipe_id', recipe.id).not('comment', 'is', null).order('created_at', { ascending: false }).limit(6),
    isMember
      ? Promise.all([
          db.from('favorites').select('recipe_id').eq('user_id', viewer.id).eq('recipe_id', recipe.id).maybeSingle(),
          db.from('cook_history').select('id').eq('user_id', viewer.id).eq('recipe_id', recipe.id).limit(1),
          db.from('ratings').select('stars, comment').eq('user_id', viewer.id).eq('recipe_id', recipe.id).maybeSingle(),
        ])
      : null,
  ]);
  if (isMember) await logView(viewer.id, recipe.id);

  const rating = ratingsMap.get(recipe.id);
  const isFavorite = !!mine?.[0].data;
  const hasCooked = !!mine?.[1].data?.length;
  const myRating = mine?.[2].data ?? undefined;

  // Avisos por ingrediente (alergia/evitar) para destacar na lista
  const allergySet = new Set(prefs?.allergies ?? []);
  const avoidSet = new Set([...(prefs?.avoid_ingredients ?? []), ...(prefs?.disliked_ingredients ?? [])]);
  const lines: DisplayLine[] = recipe.lines.map((l) => {
    const ing = ingredientMap.get(l.ingredient_id)!;
    const hit = ing.allergens.find((a) => allergySet.has(a));
    return {
      position: l.position,
      name: ing.name,
      quantity: l.quantity,
      unit: l.unit,
      grams: l.grams,
      note: l.note,
      optional: l.optional,
      group: l.group_name,
      warn: hit ? `Contém ${labelOf(ALLERGENS, hit).toLowerCase()}: sua alergia` : avoidSet.has(ing.id) ? 'Você marcou que não gosta ou prefere evitar' : undefined,
    };
  });

  // Alternativas seguras quando a receita é incompatível
  const alternatives = evaluation && !evaluation.allowed && prefs
    ? recommend(recipes.filter((r) => r.id !== recipe.id && r.occasions.some((o) => recipe.occasions.includes(o))), prefs, ingredientMap, { limit: 3 }).items
    : [];

  const n = recipe.nutrition;
  const catNames = recipe.categories.map((c) => categories.find((x) => x.id === c)).filter((c) => c != null);
  const locked = !premium;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: recipe.title,
    description: recipe.description,
    image: recipe.image_url ?? undefined,
    recipeYield: `${recipe.servings} porções`,
    prepTime: `PT${recipe.prep_minutes}M`,
    cookTime: `PT${recipe.cook_minutes}M`,
    totalTime: `PT${recipe.total_minutes}M`,
    recipeCategory: catNames.map((c) => c.name).join(', '),
    recipeCuisine: 'Brasileira',
    recipeIngredient: lines.map((l) => `${l.name}${l.note ? `, ${l.note}` : ''}`),
    nutrition: n.complete ? { '@type': 'NutritionInformation', calories: `${Math.round(n.kcal)} kcal`, proteinContent: `${n.protein_g} g`, carbohydrateContent: `${n.carbs_g} g`, fatContent: `${n.fat_g} g` } : undefined,
    aggregateRating: rating && rating.count > 0 ? { '@type': 'AggregateRating', ratingValue: rating.avg.toFixed(1), ratingCount: rating.count } : undefined,
  };

  return (
    <article className="container-page py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <nav className="mb-6 text-sm text-muted print:hidden" aria-label="Trilha">
        <Link href="/receitas" className="hover:text-forest-800">Receitas</Link>
        {catNames[0] && <> / <Link href={`/receitas?categoria=${catNames[0].id}`} className="hover:text-forest-800">{catNames[0].name}</Link></>}
      </nav>

      <header className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
        <figure className="print:hidden">
          <RecipeCover slug={recipe.slug} title={recipe.title} tone={recipe.cover_tone} imageUrl={recipe.image_url} imageAlt={recipe.image_alt} priority className="aspect-[4/3] rounded-[2rem] shadow-lift" sizes="(min-width: 1024px) 50vw, 100vw" />
          {recipe.image_url && recipe.image_credit && <figcaption className="mt-2 px-2 text-xs text-muted">{recipe.image_credit}</figcaption>}
        </figure>
        <div>
          <div className="flex flex-wrap gap-2">
            {evaluation?.allowed && <CompatibilityBadge score={evaluation.score} large />}
            {catNames.slice(0, 4).map((c) => <Link key={c.id} href={`/receitas?categoria=${c.id}`} className="rounded-full bg-forest-100 px-3 py-1 text-xs font-semibold text-forest-800 hover:bg-forest-50">{c.name}</Link>)}
          </div>
          <h1 className="mt-4 text-4xl leading-tight text-forest-950 sm:text-5xl">{recipe.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">{recipe.description}</p>
          {rating && rating.count > 0 && (
            <p className="mt-3 flex items-center gap-2 text-sm text-muted"><Stars value={rating.avg} />{rating.avg.toFixed(1)} · {rating.count} {rating.count === 1 ? 'avaliação' : 'avaliações'} de assinantes</p>
          )}
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: Clock, k: 'Tempo total', v: formatMinutes(recipe.total_minutes), sub: recipe.rest_minutes ? `${formatMinutes(recipe.rest_minutes)} de descanso` : `${recipe.prep_minutes} min preparo` },
              { icon: Gauge, k: 'Dificuldade', v: DIFFICULTY_LABEL[recipe.difficulty] },
              { icon: Users, k: 'Rende', v: `${recipe.servings} ${recipe.servings === 1 ? 'porção' : 'porções'}` },
              { icon: Wallet, k: 'Por porção', v: n.costComplete ? formatBRL(n.cost) : '—', sub: 'estimativa' },
            ].map(({ icon: Icon, k, v, sub }) => (
              <div key={k} className="rounded-2xl border border-line bg-paper p-3">
                <dt className="flex items-center gap-1.5 text-xs text-muted"><Icon className="size-3.5" />{k}</dt>
                <dd className="mt-1 font-semibold text-forest-950">{v}</dd>
                {sub && <dd className="text-xs text-muted">{sub}</dd>}
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted">
            {recipe.occasions.map((o) => labelOf(OCCASIONS, o)).join(' · ')} — {recipe.methods.map((m) => labelOf(METHODS, m)).join(', ')}
          </p>
        </div>
      </header>

      {evaluation && !evaluation.allowed && (
        <div className="mt-8 rounded-3xl border-2 border-tomato-500/40 bg-tomato-100/60 p-6" role="alert">
          <p className="flex items-center gap-2 text-lg font-semibold text-tomato-500"><AlertTriangle className="size-5" />Esta receita não é compatível com o seu perfil</p>
          <ul className="mt-2 list-disc pl-6 text-sm text-ink">{evaluation.blockers.map((b) => <li key={b}>{b}</li>)}</ul>
          {alternatives.length > 0 && (
            <>
              <p className="mt-5 text-sm font-semibold text-forest-950">Alternativas seguras para você:</p>
              <div className="mt-3 grid gap-4 sm:grid-cols-3">{alternatives.map((a) => <RecipeCard key={a.recipe.id} recipe={a.recipe} score={a.score} />)}</div>
            </>
          )}
        </div>
      )}

      <div className="mt-12 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <RecipeInteractive
            recipeId={recipe.id}
            slug={recipe.slug}
            title={recipe.title}
            baseServings={recipe.servings}
            initialServings={prefs?.default_servings ?? recipe.servings}
            lines={lines}
            toTaste={recipe.to_taste}
            costPerServing={n.costComplete ? n.cost : null}
            steps={premium?.steps ?? null}
            canInteract={isMember}
            isFavorite={isFavorite}
          />
          {prefs?.portion_size === 'grande' && <p className="mt-3 text-sm text-muted">Você prefere porções maiores: considere servir cerca de 35% a mais por pessoa.</p>}
          {prefs?.portion_size === 'pequena' && <p className="mt-3 text-sm text-muted">Você prefere porções menores: uma porção desta receita pode render um pouco mais.</p>}

          <section className="mt-12">
            <h2 className="text-3xl text-forest-950">Modo de preparo</h2>
            {locked ? (
              <div className="relative mt-5 overflow-hidden rounded-3xl border border-line bg-paper p-8">
                <div className="space-y-3 blur-sm" aria-hidden>
                  {[1, 2, 3].map((i) => <div key={i} className="h-4 rounded bg-sand" style={{ width: `${90 - i * 12}%` }} />)}
                </div>
                <div className="absolute inset-0 grid place-items-center bg-paper/70 p-6 text-center backdrop-blur-[2px]">
                  <div>
                    <Lock className="mx-auto size-8 text-forest-700" />
                    <p className="mt-3 text-lg font-semibold text-forest-950">Passo a passo, dicas e substituições são exclusivos para assinantes</p>
                    <Link href={viewer ? '/assinar' : '/cadastro'} className={buttonClass('primary', 'md', 'mt-4')}>{viewer ? 'Assinar para ver' : 'Criar conta e assinar'}</Link>
                  </div>
                </div>
              </div>
            ) : (
              <ol className="mt-5 space-y-4">
                {premium.steps.map((s, i) => (
                  <li key={s.position} className="flex gap-4">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-forest-900 font-display text-lime-400">{i + 1}</span>
                    <p className="pt-1.5 leading-relaxed">{s.text}{s.timer_seconds ? <span className="ml-2 whitespace-nowrap rounded-full bg-lime-100 px-2 py-0.5 text-xs font-semibold text-forest-800">⏱ {formatMinutes(Math.round(s.timer_seconds / 60))}</span> : null}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {premium && (
            <>
              {premium.tips.length > 0 && (
                <section className="mt-12">
                  <h2 className="text-3xl text-forest-950">Dicas</h2>
                  <ul className="mt-4 space-y-2">{premium.tips.map((t) => <li key={t} className="rounded-2xl bg-lime-100/70 px-5 py-3">{t}</li>)}</ul>
                </section>
              )}
              {premium.substitutions.length > 0 && (
                <section className="mt-12">
                  <h2 className="text-3xl text-forest-950">Substituições</h2>
                  <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-paper px-5">
                    {premium.substitutions.map((s) => (
                      <li key={s.from + s.to} className="py-3"><strong className="text-forest-900">{s.from}</strong> → {s.to}{s.note && <span className="block text-sm text-muted">{s.note}</span>}</li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-muted">Substituições mudam os valores nutricionais e o custo calculados para a receita original.</p>
                </section>
              )}
              <section className="mt-12 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-paper p-5"><p className="flex items-center gap-2 font-semibold text-forest-950"><Snowflake className="size-4" />Como armazenar</p><p className="mt-2 text-sm text-muted">{premium.storage}</p></div>
                <div className="rounded-2xl border border-line bg-paper p-5"><p className="flex items-center gap-2 font-semibold text-forest-950"><ShieldCheck className="size-4" />Validade</p><p className="mt-2 text-sm text-muted">{premium.shelfLife}</p></div>
              </section>
            </>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <NutritionPanel n={n} servingsLabel="1 porção" />
          {evaluation?.allowed && (
            <div className="rounded-3xl border border-line bg-paper p-5">
              <p className="font-semibold text-forest-950">Como calculamos a compatibilidade ({evaluation.score}%)</p>
              <ul className="mt-3 space-y-2.5 text-sm">
                {evaluation.criteria.map((c) => (
                  <li key={c.id}>
                    <div className="flex justify-between gap-2"><span className="font-medium">{c.label}</span><span className="tabular-nums text-muted">{c.points}/{c.max}</span></div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-sand"><div className="h-full rounded-full bg-forest-600" style={{ width: `${(c.points / c.max) * 100}%` }} /></div>
                    <p className="mt-1 text-xs text-muted">{c.detail}</p>
                  </li>
                ))}
              </ul>
              {evaluation.warnings.length > 0 && <ul className="mt-4 space-y-1 rounded-xl bg-honey-100 p-3 text-xs text-cacao-600">{evaluation.warnings.map((w) => <li key={w}>{w}</li>)}</ul>}
            </div>
          )}
          <div className="rounded-3xl border border-line bg-paper p-5">
            <p className="flex items-center gap-2 font-semibold text-forest-950"><Utensils className="size-4" />Utensílios</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">{recipe.utensils.map((u) => <li key={u} className="rounded-full bg-sand px-3 py-1 text-sm">{u}</li>)}</ul>
          </div>
        </aside>
      </div>

      <section className="mt-16 max-w-3xl print:hidden">
        <h2 className="text-3xl text-forest-950">Avaliações</h2>
        {rating && rating.count > 0 ? (
          <p className="mt-2 flex items-center gap-2 text-muted"><Stars value={rating.avg} size="size-5" />{rating.avg.toFixed(1)} de 5 · {rating.count} {rating.count === 1 ? 'avaliação' : 'avaliações'}</p>
        ) : (
          <p className="mt-2 text-muted">Ainda sem avaliações. Assinantes podem avaliar depois de preparar a receita.</p>
        )}
        <div className="mt-5 space-y-3">
          {comments.data?.map((c, i) => (
            <figure key={i} className="rounded-2xl border border-line bg-paper p-4">
              <Stars value={c.stars} />
              <blockquote className="mt-2 text-sm">{c.comment}</blockquote>
              <figcaption className="mt-1 text-xs text-muted">Assinante · {new Date(c.created_at).toLocaleDateString('pt-BR')}</figcaption>
            </figure>
          ))}
        </div>
        {isMember && (
          <div className="mt-6">
            {hasCooked ? <RatingForm recipeId={recipe.id} slug={recipe.slug} initial={myRating} /> : <p className="text-sm text-muted">Marque “Já preparei” para poder avaliar esta receita.</p>}
          </div>
        )}
      </section>
    </article>
  );
}
