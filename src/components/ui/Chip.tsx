'use client';
import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from './cn';

export function Chip({ selected, onClick, children, tone = 'forest', disabled }: { selected: boolean; onClick: () => void; children: ReactNode; tone?: 'forest' | 'tomato'; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-all duration-150 active:scale-95 disabled:opacity-40',
        selected
          ? tone === 'tomato'
            ? 'border-tomato-500 bg-tomato-500 text-white'
            : 'border-forest-800 bg-forest-900 text-cream'
          : 'border-line bg-paper text-ink hover:border-forest-600/40 hover:bg-forest-50',
      )}
    >
      {selected && <Check className="size-3.5" aria-hidden />}
      {children}
    </button>
  );
}

export function OptionCard({ selected, onClick, title, description, icon }: { selected: boolean; onClick: () => void; title: string; description?: string; icon?: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-150 active:scale-[0.98]',
        selected ? 'border-forest-700 bg-forest-50 ring-2 ring-forest-700/15' : 'border-line bg-paper hover:border-forest-600/40',
      )}
    >
      {icon && <span className="text-2xl leading-none">{icon}</span>}
      <span className="flex-1">
        <span className="block font-semibold text-forest-950">{title}</span>
        {description && <span className="mt-0.5 block text-sm text-muted">{description}</span>}
      </span>
      <span className={cn('mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition', selected ? 'border-forest-800 bg-forest-800 text-cream' : 'border-line')}>
        {selected && <Check className="size-3" />}
      </span>
    </button>
  );
}
