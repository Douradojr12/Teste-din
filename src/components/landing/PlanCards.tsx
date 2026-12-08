import { Check } from 'lucide-react';
import type { Plan } from '@/lib/catalog';
import { formatBRL } from '@/lib/domain/units';
import { cn } from '../ui/cn';

export function planPriceInfo(p: Plan) {
  const total = p.price_cents / 100;
  const monthly = total / p.interval_months;
  return { total, monthly };
}

export function PlanCard({ plan, action, current }: { plan: Plan; action: React.ReactNode; current?: boolean }) {
  const { total, monthly } = planPriceInfo(plan);
  const hl = plan.highlight;
  return (
    <div className={cn('relative flex flex-col rounded-[2rem] p-8 transition-transform duration-300 hover:-translate-y-1', hl ? 'bg-forest-950 text-cream shadow-lift' : 'border border-line bg-paper')}>
      {hl && <span className="absolute -top-3 left-8 rounded-full bg-lime-400 px-3 py-1 text-xs font-bold text-forest-950">Melhor custo</span>}
      {current && <span className="absolute -top-3 right-8 rounded-full bg-forest-100 px-3 py-1 text-xs font-bold text-forest-900">Seu plano</span>}
      <h3 className={cn('text-2xl', hl ? 'text-cream' : 'text-forest-950')}>{plan.name}</h3>
      <p className={cn('mt-1 text-sm', hl ? 'text-cream/70' : 'text-muted')}>{plan.description}</p>
      <p className="mt-6 flex items-baseline gap-1">
        <span className="font-display text-5xl">{formatBRL(monthly).replace(/\s/, ' ')}</span>
        <span className={hl ? 'text-cream/70' : 'text-muted'}>/mês</span>
      </p>
      <p className={cn('mt-1 text-sm', hl ? 'text-lime-300' : 'text-muted')}>
        {plan.interval_months === 1 ? 'Cobrado mensalmente' : `${formatBRL(total)} cobrados a cada ${plan.interval_months} meses`}
      </p>
      <ul className="mt-6 flex-1 space-y-2.5">
        {plan.features.map((f) => (
          <li key={f} className="flex gap-2.5 text-sm">
            <Check className={cn('mt-0.5 size-4 shrink-0', hl ? 'text-lime-400' : 'text-forest-600')} />
            {f}
          </li>
        ))}
      </ul>
      <div className="mt-8">{action}</div>
    </div>
  );
}
