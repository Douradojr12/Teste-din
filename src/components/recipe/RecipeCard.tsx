import { Clock, Flame, Lock, Wallet } from 'lucide-react';
import Link from 'next/link';
import type { CatalogRecipe } from '@/lib/domain/types';
import { formatBRL, formatMinutes } from '@/lib/domain/units';
import { cn } from '../ui/cn';
import { CompatibilityBadge } from './CompatibilityBadge';
import { RecipeCover } from './RecipeCover';

export function RecipeCard({
  recipe,
  score,
  locked,
  className,
  priority,
  reason,
  footer,
}: {
  recipe: CatalogRecipe;
  score?: number;
  locked?: boolean;
  className?: string;
  priority?: boolean;
  reason?: string;
  footer?: React.ReactNode;
}) {
  const n = recipe.nutrition;
  return (
    <article className={cn('group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-paper shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift', className)}>
      <Link href={`/receitas/${recipe.slug}`} className="absolute inset-0 z-10" aria-label={recipe.title} />
      <div className="relative">
        <RecipeCover slug={recipe.slug} title={recipe.title} tone={recipe.cover_tone} imageUrl={recipe.image_url} imageAlt={recipe.image_alt} priority={priority} className="aspect-[4/3] transition-transform duration-500 group-hover:scale-[1.03]" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {score != null && <CompatibilityBadge score={score} />}
          {recipe.is_free && <span className="rounded-full bg-paper/90 px-2.5 py-1 text-xs font-bold text-forest-900 backdrop-blur">Grátis</span>}
        </div>
        {locked && !recipe.is_free && (
          <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-forest-950/70 text-cream backdrop-blur" title="Conteúdo para assinantes">
            <Lock className="size-4" />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-display text-lg leading-snug text-forest-950 group-hover:text-forest-700">{recipe.title}</h3>
        {reason && <p className="text-sm text-muted">{reason}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[0.8rem] font-medium text-muted">
          <span className="inline-flex items-center gap-1"><Clock className="size-3.5" />{formatMinutes(recipe.total_minutes)}</span>
          {n.complete && <span className="inline-flex items-center gap-1"><Flame className="size-3.5" />{Math.round(n.kcal)} kcal</span>}
          {n.complete && <span>{n.protein_g.toFixed(0)} g prot.</span>}
          {n.costComplete && <span className="inline-flex items-center gap-1"><Wallet className="size-3.5" />{formatBRL(n.cost)}</span>}
        </div>
        {footer && <div className="relative z-20 pt-2">{footer}</div>}
      </div>
    </article>
  );
}
