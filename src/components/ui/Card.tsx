import type { HTMLAttributes } from 'react';
import { cn } from './cn';

export function Card({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-3xl border border-line/70 bg-paper p-6 shadow-soft sm:p-7', className)} {...p} />;
}

export function SectionTitle({ eyebrow, title, description, action, className }: { eyebrow?: React.ReactNode; title: string; description?: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('mb-5 flex flex-wrap items-end justify-between gap-3', className)}>
      <div>
        {eyebrow && <p className="mb-1 text-xs font-bold tracking-[0.14em] text-forest-600 uppercase">{eyebrow}</p>}
        <h2 className="text-2xl text-forest-950 sm:text-[1.7rem]">{title}</h2>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
