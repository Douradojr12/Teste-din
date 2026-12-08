import { Info } from 'lucide-react';
import type { NutritionResult } from '@/lib/domain/nutrition';
import { macroSplit } from '@/lib/domain/nutrition';

const fmt = (v: number, d = 1) => v.toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: 0 });

export function NutritionPanel({ n, servingsLabel }: { n: NutritionResult; servingsLabel: string }) {
  if (!n.complete) {
    return (
      <div className="rounded-2xl bg-honey-100 p-4 text-sm text-cacao-600">
        Informação nutricional indisponível: algum ingrediente desta receita não tem composição registrada nas tabelas usadas.
      </div>
    );
  }
  const split = macroSplit(n);
  const items = [
    { label: 'Proteínas', value: `${fmt(n.protein_g)} g`, pct: split.protein, color: 'bg-forest-700' },
    { label: 'Carboidratos', value: `${fmt(n.carbs_g)} g`, pct: split.carbs, color: 'bg-honey-500' },
    { label: 'Gorduras', value: `${fmt(n.fat_g)} g`, pct: split.fat, color: 'bg-tomato-500' },
  ];
  return (
    <div className="rounded-3xl border border-line bg-paper p-5">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-muted">Por porção · {servingsLabel}</p>
        <p className="font-display text-3xl text-forest-950">
          {Math.round(n.kcal)} <span className="text-base text-muted">kcal</span>
        </p>
      </div>
      <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-sand" aria-hidden>
        {items.map((i) => (
          <span key={i.label} className={i.color} style={{ width: `${i.pct}%` }} />
        ))}
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map((i) => (
          <div key={i.label}>
            <dt className="flex items-center gap-1.5 text-xs text-muted"><span className={`size-2 rounded-full ${i.color}`} />{i.label}</dt>
            <dd className="font-semibold text-forest-950">{i.value}</dd>
          </div>
        ))}
        <div>
          <dt className="text-xs text-muted">Fibras</dt>
          <dd className="font-semibold text-forest-950">{n.fiber_g == null ? '—' : `${fmt(n.fiber_g)} g`}</dd>
        </div>
      </dl>
      <p className="mt-4 flex gap-2 text-xs leading-relaxed text-muted">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        <span>
          Valores estimados a partir da Tabela Brasileira de Composição de Alimentos (TACO/NEPA-Unicamp) e, quando o alimento não consta nela, da base USDA ou do rótulo. Variam conforme marca e preparo; não substituem orientação de nutricionista.
          {!n.fiberComplete && ' Fibras parcialmente informadas.'}
        </span>
      </p>
    </div>
  );
}
