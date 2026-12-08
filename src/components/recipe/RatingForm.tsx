'use client';
import { Star } from 'lucide-react';
import { useState, useTransition } from 'react';
import { rateRecipe } from '@/lib/actions/recipes';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Field';
import { cn } from '../ui/cn';
import { useToast } from '../ui/Toast';

export function Stars({ value, size = 'size-4' }: { value: number; size?: string }) {
  return (
    <span className="inline-flex" aria-label={`${value.toFixed(1)} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={cn(size, i <= Math.round(value) ? 'fill-honey-500 text-honey-500' : 'text-line')} />)}
    </span>
  );
}

export function RatingForm({ recipeId, slug, initial }: { recipeId: string; slug: string; initial?: { stars: number; comment: string | null } }) {
  const toast = useToast();
  const [stars, setStars] = useState(initial?.stars ?? 0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState(initial?.comment ?? '');
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!stars) return toast('Escolha de 1 a 5 estrelas.', 'error');
        start(async () => {
          const r = await rateRecipe(recipeId, stars, comment, slug);
          toast(r.error ?? 'Obrigado pela avaliação!', r.error ? 'error' : 'success');
        });
      }}
      className="space-y-3 rounded-2xl border border-line bg-paper p-5"
    >
      <p className="font-semibold text-forest-950">{initial ? 'Sua avaliação' : 'Avalie esta receita'}</p>
      <div className="flex" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" onClick={() => setStars(i)} onMouseEnter={() => setHover(i)} aria-label={`${i} estrela${i > 1 ? 's' : ''}`} className="p-0.5 transition-transform active:scale-90">
            <Star className={cn('size-7', i <= (hover || stars) ? 'fill-honey-500 text-honey-500' : 'text-line')} />
          </button>
        ))}
      </div>
      <Textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} placeholder="Comentário opcional: o que achou, o que mudaria?" className="min-h-20" />
      <Button type="submit" size="sm" disabled={pending}>{pending ? 'Enviando…' : 'Enviar avaliação'}</Button>
    </form>
  );
}
