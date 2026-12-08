'use client';
import { CalendarPlus, ChefHat, CheckCircle2, Heart, Minus, Plus, Printer, Share2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { markCooked, toggleFavorite } from '@/lib/actions/recipes';
import { formatBRL, formatQuantity } from '@/lib/domain/units';
import { Button, buttonClass } from '../ui/Button';
import { cn } from '../ui/cn';
import { useToast } from '../ui/Toast';
import { CookingMode, type Step } from './CookingMode';

export interface DisplayLine {
  position: number;
  name: string;
  quantity: number;
  unit: string;
  grams: number;
  note: string | null;
  optional: boolean;
  group: string | null;
  warn?: string;
}

export function RecipeInteractive({
  recipeId,
  slug,
  title,
  baseServings,
  initialServings,
  lines,
  toTaste,
  costPerServing,
  steps,
  canInteract,
  isFavorite,
}: {
  recipeId: string;
  slug: string;
  title: string;
  baseServings: number;
  initialServings: number;
  lines: DisplayLine[];
  toTaste: string[];
  costPerServing: number | null;
  steps: Step[] | null;
  canInteract: boolean;
  isFavorite: boolean;
}) {
  const toast = useToast();
  const router = useRouter();
  const [servings, setServings] = useState(initialServings);
  const [fav, setFav] = useState(isFavorite);
  const [cooking, setCooking] = useState(false);
  const [pending, start] = useTransition();
  const factor = servings / baseServings;

  const groups = new Map<string, DisplayLine[]>();
  for (const l of lines) groups.set(l.group ?? '', [...(groups.get(l.group ?? '') ?? []), l]);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast('Link copiado!');
      }
    } catch {}
  };

  const onFav = () =>
    start(async () => {
      const r = await toggleFavorite(recipeId);
      if (r.error) return toast(r.error, 'error');
      setFav(!!r.favorited);
      toast(r.favorited ? 'Adicionada aos favoritos' : 'Removida dos favoritos');
    });

  const onCooked = () =>
    start(async () => {
      const r = await markCooked(recipeId, servings);
      setCooking(false);
      if (r.error) return toast(r.error, 'error');
      toast('Preparo registrado no seu histórico. Agora você pode avaliar a receita!');
      router.refresh();
    });

  return (
    <div>
      {/* ações */}
      <div className="flex flex-wrap gap-2 print:hidden">
        {steps && (
          <Button size="lg" onClick={() => setCooking(true)}><ChefHat className="size-5" />Modo cozinha</Button>
        )}
        {canInteract && (
          <>
            <Button variant="outline" onClick={onFav} disabled={pending} aria-pressed={fav}>
              <Heart className={cn('size-4 transition', fav && 'scale-110 fill-tomato-500 text-tomato-500')} />{fav ? 'Favorita' : 'Favoritar'}
            </Button>
            <Link href={`/planejamento?adicionar=${slug}`} className={buttonClass('outline')}><CalendarPlus className="size-4" />Planejar</Link>
            <Button variant="outline" onClick={onCooked} disabled={pending}><CheckCircle2 className="size-4" />Já preparei</Button>
          </>
        )}
        <Button variant="ghost" onClick={share}><Share2 className="size-4" />Compartilhar</Button>
        <Button variant="ghost" onClick={() => window.print()}><Printer className="size-4" />Imprimir</Button>
      </div>

      {/* ingredientes */}
      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl text-forest-950">Ingredientes</h2>
          <div className="flex items-center gap-3 rounded-full border border-line bg-paper p-1 print:hidden">
            <button onClick={() => setServings((s) => Math.max(1, s - 1))} className="grid size-9 place-items-center rounded-full hover:bg-forest-100" aria-label="Diminuir porções"><Minus className="size-4" /></button>
            <span className="min-w-24 text-center text-sm font-semibold" aria-live="polite">{servings} {servings === 1 ? 'porção' : 'porções'}</span>
            <button onClick={() => setServings((s) => Math.min(48, s + 1))} className="grid size-9 place-items-center rounded-full hover:bg-forest-100" aria-label="Aumentar porções"><Plus className="size-4" /></button>
          </div>
          <p className="hidden text-sm print:block">{servings} {servings === 1 ? 'porção' : 'porções'}</p>
        </div>
        {[...groups.entries()].map(([g, ls]) => (
          <div key={g} className="mt-5">
            {g && <p className="mb-1 text-sm font-bold uppercase tracking-wider text-forest-600">{g}</p>}
            <ul className="divide-y divide-line rounded-2xl border border-line bg-paper px-5">
              {ls.map((l) => (
                <li key={l.position} className="flex items-baseline justify-between gap-4 py-3">
                  <span>
                    {l.name}
                    {l.note && <span className="text-muted">, {l.note}</span>}
                    {l.optional && <span className="ml-1.5 rounded-full bg-sand px-2 py-0.5 text-xs text-muted">opcional</span>}
                    {l.warn && <span className="mt-0.5 block text-xs font-semibold text-tomato-500">{l.warn}</span>}
                  </span>
                  <span className="shrink-0 text-right font-semibold text-forest-900">
                    {formatQuantity(l.quantity * factor, l.unit)}
                    {l.unit !== 'g' && l.unit !== 'ml' && <span className="block text-xs font-normal text-muted">≈ {Math.round(l.grams * factor)} g</span>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {toTaste.length > 0 && <p className="mt-3 text-sm text-muted">A gosto: {toTaste.join(', ')}.</p>}
        {costPerServing != null && (
          <p className="mt-4 rounded-2xl bg-lime-100 px-5 py-3 text-sm text-forest-900">
            Custo estimado: <strong>{formatBRL(costPerServing * servings)}</strong> para {servings} {servings === 1 ? 'porção' : 'porções'} ({formatBRL(costPerServing)} por porção), com preços médios de mercado.
          </p>
        )}
      </section>

      {steps && <CookingMode title={title} steps={steps} open={cooking} onClose={() => setCooking(false)} onFinish={canInteract ? onCooked : () => setCooking(false)} />}
    </div>
  );
}
