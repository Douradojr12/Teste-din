import { ArrowRight, CalendarDays, ChefHat, Leaf, ListChecks, ShieldCheck, Sparkles, Timer, Wallet } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Faq } from '@/components/landing/Faq';
import { PlanCard } from '@/components/landing/PlanCards';
import { NutritionPanel } from '@/components/recipe/NutritionPanel';
import { RecipeCard } from '@/components/recipe/RecipeCard';
import { RecipeCover } from '@/components/recipe/RecipeCover';
import { buttonClass } from '@/components/ui/Button';
import { getViewer } from '@/lib/auth';
import { getCatalogMaps, getHomeContent } from '@/lib/catalog';
import { formatBRL, formatMinutes, formatQuantity } from '@/lib/domain/units';

const STEPS = [
  { icon: ListChecks, title: 'Conte o que você gosta', text: 'Ingredientes favoritos, o que não come, alergias, rotina, orçamento e utensílios. Leva uns 3 minutos.' },
  { icon: Sparkles, title: 'Receba receitas compatíveis', text: 'Cada receita ganha uma nota de compatibilidade com o seu perfil, com o motivo explicado.' },
  { icon: ChefHat, title: 'Cozinhe sem complicação', text: 'Passo a passo com temporizadores, porções ajustáveis, substituições e lista de compras da semana.' },
];

const BENEFITS = [
  { icon: Leaf, title: 'Ingredientes de verdade', text: 'Receitas com comida de mercado comum: frango, ovos, legumes, aveia, feijão. Nada de produto milagroso.' },
  { icon: ShieldCheck, title: 'Alergias respeitadas', text: 'Alergias e restrições bloqueiam receitas incompatíveis. Elas nunca aparecem nas suas sugestões.' },
  { icon: Wallet, title: 'Custo por porção', text: 'Estimativa de quanto cada prato custa, para escolher receitas que cabem no seu bolso.' },
  { icon: Timer, title: 'Feitas para a rotina', text: 'Filtre por tempo de preparo, air fryer, marmita ou sem fogão. Tem opção de 5 a 60 minutos.' },
  { icon: CalendarDays, title: 'Semana planejada', text: 'Monte o cardápio da semana e gere uma lista de compras somada, separada por seção do mercado.' },
  { icon: Sparkles, title: 'Nutrição calculada', text: 'Calorias e macros calculados a partir da tabela TACO, com a fonte indicada. Sem números inventados.' },
];

const EXAMPLES = [
  { name: 'Exemplo: quem trabalha fora', text: 'Situação ilustrativa: alguém que precisa de marmitas pode filtrar por "Marmitas", definir até R$ 10 por porção e montar a semana em poucos minutos.' },
  { name: 'Exemplo: quem tem alergia', text: 'Situação ilustrativa: uma pessoa alérgica a amendoim marca isso no cadastro e nenhuma receita com amendoim é recomendada a ela.' },
  { name: 'Exemplo: quem treina', text: 'Situação ilustrativa: quem quer mais proteína no pós-treino vê primeiro receitas da categoria Proteicas e ajusta a porção.' },
];

export default async function HomePage() {
  const viewer = await getViewer();
  if (viewer?.isSubscriber) redirect('/painel');

  const [{ recipes, plans, bySlug, ingredientMap }, home] = await Promise.all([getCatalogMaps(), getHomeContent()]);
  const featured = home.featuredSlugs.map((s) => bySlug.get(s)).filter((r) => r != null).slice(0, 6);
  const demo = bySlug.get('panqueca-de-banana-com-aveia') ?? recipes[0];
  const hero = bySlug.get('prato-feito-de-frango-grelhado') ?? featured[0] ?? recipes[0];
  const ctaHref = viewer ? '/assinar' : '/cadastro';
  const quick = recipes.filter((r) => r.total_minutes <= 15).length;

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-40 size-[38rem] rounded-full bg-lime-300/40 blur-3xl" />
        <div className="container-page relative grid items-center gap-12 pb-20 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
          <div className="stagger">
            <p className="inline-flex items-center gap-2 rounded-full border border-forest-600/15 bg-paper px-3.5 py-1.5 text-sm font-semibold text-forest-800">
              <span className="size-2 rounded-full bg-lime-500" /> {recipes.length} receitas com nutrição calculada
            </p>
            <h1 className="mt-6 text-[2.9rem] leading-[1.02] text-forest-950 sm:text-6xl lg:text-[4.4rem]">
              Comer saudável nunca foi tão <em className="text-forest-600">gostoso.</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Descubra receitas fitness feitas para o seu paladar, sua rotina e seu bolso. Escolha o que gosta, defina suas preferências e encontre refeições deliciosas para todos os momentos do dia.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={ctaHref} className={buttonClass('primary', 'lg')}>
                Começar agora <ArrowRight className="size-5" />
              </Link>
              <Link href="/receitas" className={buttonClass('outline', 'lg')}>Ver receitas</Link>
            </div>
            <p className="mt-4 text-sm text-muted">{plans.length ? `A partir de ${formatBRL(Math.min(...plans.map((p) => p.price_cents / 100 / p.interval_months)))}/mês. ` : ''}Cancele quando quiser.</p>
          </div>

          <div className="relative mx-auto w-full max-w-lg animate-fade-in">
            <RecipeCover slug={hero.slug} title={hero.title} tone={hero.cover_tone} imageUrl={hero.image_url} imageAlt={hero.image_alt} priority className="aspect-square rounded-[2.5rem] shadow-lift" sizes="(min-width: 1024px) 40vw, 100vw" />
            <div className="absolute -left-4 bottom-10 w-56 animate-float rounded-2xl bg-paper p-4 shadow-lift sm:-left-10">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Por porção</p>
              <p className="mt-1 font-display text-lg leading-tight text-forest-950">{hero.title}</p>
              {hero.nutrition.complete && (
                <p className="mt-2 text-sm text-muted">
                  {Math.round(hero.nutrition.kcal)} kcal · {hero.nutrition.protein_g.toFixed(0)} g de proteína
                </p>
              )}
            </div>
            <div className="absolute -right-2 top-8 animate-float rounded-2xl bg-forest-950 px-4 py-3 text-cream shadow-lift [animation-delay:1.5s] sm:-right-6">
              <p className="text-xs text-cream/60">Custo estimado</p>
              <p className="font-display text-xl text-lime-400">{formatBRL(hero.nutrition.cost)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- COMO FUNCIONA ---------------- */}
      <section id="como-funciona" className="scroll-mt-24 bg-paper py-24">
        <div className="container-page">
          <p className="text-sm font-bold uppercase tracking-widest text-forest-600">Como funciona</p>
          <h2 className="mt-3 max-w-2xl text-4xl text-forest-950 sm:text-5xl">Do seu gosto para o seu prato em três passos</h2>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="relative rounded-3xl border border-line bg-cream p-8">
                <span className="absolute right-6 top-4 font-display text-6xl text-forest-900/10">{i + 1}</span>
                <span className="grid size-12 place-items-center rounded-2xl bg-lime-400 text-forest-950"><Icon className="size-6" /></span>
                <h3 className="mt-6 text-2xl text-forest-950">{title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- DEMO DE RECEITA ---------------- */}
      <section className="py-24">
        <div className="container-page grid items-start gap-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-forest-600">Veja uma receita por dentro</p>
            <h2 className="mt-3 text-4xl text-forest-950 sm:text-5xl">{demo.title}</h2>
            <p className="mt-4 text-lg text-muted">{demo.description}</p>
            <div className="mt-6 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full bg-forest-100 px-3 py-1.5 font-semibold text-forest-900">{formatMinutes(demo.total_minutes)}</span>
              <span className="rounded-full bg-forest-100 px-3 py-1.5 font-semibold text-forest-900">{demo.servings} {demo.servings > 1 ? 'porções' : 'porção'}</span>
              {demo.nutrition.costComplete && <span className="rounded-full bg-lime-100 px-3 py-1.5 font-semibold text-forest-900">{formatBRL(demo.nutrition.cost)} por porção</span>}
            </div>
            <div className="mt-8"><NutritionPanel n={demo.nutrition} servingsLabel="1 porção" /></div>
          </div>
          <div className="rounded-[2rem] border border-line bg-paper p-6 shadow-soft sm:p-8">
            <RecipeCover slug={demo.slug} title={demo.title} tone={demo.cover_tone} imageUrl={demo.image_url} imageAlt={demo.image_alt} className="aspect-[16/9] rounded-2xl" />
            <h3 className="mt-6 text-xl text-forest-950">Ingredientes</h3>
            <ul className="mt-3 divide-y divide-line">
              {demo.lines.map((l) => {
                const ing = ingredientMap.get(l.ingredient_id);
                return (
                  <li key={l.position} className="flex justify-between gap-4 py-2.5 text-sm">
                    <span>{ing?.name}{l.note ? <span className="text-muted">, {l.note}</span> : null}{l.optional ? <span className="text-muted"> (opcional)</span> : null}</span>
                    <span className="shrink-0 font-semibold text-forest-900">{formatQuantity(l.quantity, l.unit)}</span>
                  </li>
                );
              })}
            </ul>
            <Link href={`/receitas/${demo.slug}`} className={buttonClass('secondary', 'md', 'mt-6 w-full')}>Abrir a receita completa (grátis)</Link>
          </div>
        </div>
      </section>

      {/* ---------------- BENEFÍCIOS ---------------- */}
      <section className="bg-forest-950 py-24 text-cream">
        <div className="container-page">
          <h2 className="max-w-2xl text-4xl sm:text-5xl">Feito para quem quer comer bem sem complicar</h2>
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-cream/10 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="bg-forest-950 p-8 transition-colors hover:bg-forest-900">
                <Icon className="size-7 text-lime-400" />
                <h3 className="mt-5 text-xl">{title}</h3>
                <p className="mt-2 leading-relaxed text-cream/65">{text}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm text-cream/50">{quick} receitas ficam prontas em até 15 minutos.</p>
        </div>
      </section>

      {/* ---------------- DESTAQUES ---------------- */}
      {featured.length > 0 && (
        <section className="py-24">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-4xl text-forest-950 sm:text-5xl">Algumas receitas do cardápio</h2>
              <Link href="/receitas" className={buttonClass('ghost', 'md')}>Ver todas <ArrowRight className="size-4" /></Link>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((r) => <RecipeCard key={r.id} recipe={r} locked />)}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- PLANOS ---------------- */}
      <section id="planos" className="scroll-mt-24 bg-sand/60 py-24">
        <div className="container-page">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-forest-600">Planos</p>
            <h2 className="mt-3 text-4xl text-forest-950 sm:text-5xl">Escolha como quer assinar</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">Acesso completo nos dois planos. Pagamento seguro pelo Mercado Pago e cancelamento a qualquer momento.</p>
          </div>
          <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-2">
            {plans.map((p) => (
              <PlanCard key={p.id} plan={p} action={<Link href={viewer ? `/assinar?plano=${p.id}` : `/cadastro`} className={buttonClass(p.highlight ? 'lime' : 'primary', 'lg', 'w-full')}>Assinar o plano {p.name.toLowerCase()}</Link>} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- EXEMPLOS DE USO ---------------- */}
      <section className="py-24">
        <div className="container-page">
          <h2 className="text-4xl text-forest-950 sm:text-5xl">Como pessoas diferentes podem usar</h2>
          <p className="mt-3 max-w-2xl text-muted">
            Os quadros abaixo são <strong>exemplos ilustrativos</strong> de uso, não depoimentos de clientes reais.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {EXAMPLES.map((e) => (
              <figure key={e.name} className="rounded-3xl border border-dashed border-forest-600/30 bg-paper p-7">
                <span className="rounded-full bg-honey-100 px-2.5 py-1 text-xs font-bold text-cacao-600">Exemplo ilustrativo</span>
                <blockquote className="mt-4 leading-relaxed text-ink">{e.text}</blockquote>
                <figcaption className="mt-4 text-sm font-semibold text-forest-800">{e.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- FAQ ---------------- */}
      <section id="perguntas" className="scroll-mt-24 pb-8">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="text-4xl text-forest-950 sm:text-5xl">Perguntas frequentes</h2>
            <p className="mt-4 text-muted">Ficou alguma dúvida sobre a assinatura ou sobre as receitas? Começamos pelas mais comuns.</p>
          </div>
          <Faq />
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="container-page pt-16">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-lime-400 px-8 py-16 text-center sm:px-16">
          <div className="pointer-events-none absolute -bottom-24 -left-10 size-72 rounded-full bg-lime-300" />
          <h2 className="relative mx-auto max-w-2xl text-4xl text-forest-950 sm:text-5xl">Sua próxima refeição pode ser a mais gostosa da semana.</h2>
          <Link href={ctaHref} className={buttonClass('primary', 'lg', 'relative mt-8')}>Criar minha conta <ArrowRight className="size-5" /></Link>
        </div>
      </section>
    </>
  );
}
