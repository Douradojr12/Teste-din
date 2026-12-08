import type { ReactNode } from 'react';
import { cn } from './cn';

const tones = {
  forest: 'bg-forest-100 text-forest-800',
  lime: 'bg-lime-100 text-forest-900',
  tomato: 'bg-tomato-100 text-tomato-500',
  honey: 'bg-honey-100 text-cacao-600',
  neutral: 'bg-sand text-muted',
  dark: 'bg-forest-900 text-cream',
} as const;

export function Badge({ children, tone = 'forest', className }: { children: ReactNode; tone?: keyof typeof tones; className?: string }) {
  return <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', tones[tone], className)}>{children}</span>;
}
