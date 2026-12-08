import type { ReactNode } from 'react';
import { cn } from './cn';

export function EmptyState({ icon, title, description, action, className }: { icon?: ReactNode; title: string; description: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center rounded-3xl border border-dashed border-line bg-paper/60 px-6 py-14 text-center animate-fade-in', className)}>
      {icon && <div className="mb-4 grid size-16 place-items-center rounded-2xl bg-lime-100 text-forest-800 [&_svg]:size-7">{icon}</div>}
      <h3 className="text-xl text-forest-950">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
