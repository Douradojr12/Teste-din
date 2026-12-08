'use client';
import { ChevronLeft, ChevronRight, Plus, Printer, Search, ShoppingBasket, Sparkles, Trash2, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import { RecipeCover } from '@/components/recipe/RecipeCover';
import { Button, buttonClass } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/components/ui/cn';
import { useToast } from '@/components/ui/Toast';
import { autoFillWeek, clearWeek, removePlanItem, setPlanItem, toggleShoppingItem } from '@/lib/actions/planner';
import { SLOTS, WEEKDAYS } from '@/lib/domain/labels';
import type { ShoppingList } from '@/lib/domain/shopping';
import { normalize } from '@/lib/domain/text';
import { formatBRL } from '@/lib/domain/units';
import { addDays, formatDayMonth, SLOT_OCCASIONS } from '@/lib/domain/week';

export interface PlannerItem {
  day: number;
  slot: string;
  servings: number;
  recipe: { id: string; slug: string; title: string; tone: string; image: string | null; kcal: number | null; protein: number | null; cost: number | null };
}
export interface PlannerOption { id: string; slug: string; title: string; occasions: string[]; score: number; kcal: number | null; cost: number | null; minutes: number }

export function Planner(props: {
  weekStart: string;
  prevWeek: string;
  nextWeek: string;
  isCurrentWeek: boolean;
  items: PlannerItem[];
  options: PlannerOption[];
  list: ShoppingList;
  checked: string[];
  defaultServings: number;
  pendingRecipe: { id: string; title: string } | null;
  pendingBlocked: string | null;
}) {
  const { weekStart, items, options, list } = props;
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [picker, setPicker] = useState<{ day: number; slot: string } | null>(null);
  const [query, setQuery] = useState('');
  const [onlySlot, setOnlySlot] = useState(true);
  const [servings, setServings] = useState(props.defaultServings);
  const [checked, setChecked] = useState(new Set(props.checked));
  const [tab, setTab] = useState<'semana' | 'compras'>('semana');
  const [fillOpen, setFillOpen] = useState(false);
  const [fillSlots, setFillSlots] = useState<string[]>(['almoco', 'jantar']);
  const [adding, setAdding] = useState(props.pendingRecipe);

  const byCell = useMemo(() => new Map(items.map((i) => [`${i.day}-${i.slot}`, i])), [items]);
  const run = (fn: () => Promise<{ error?: string; added?: number }>, ok?: string) =>
    start(async () => {
      const r = await fn();
      if (r.error) toast(r.error, 'error');
      else {
        if (ok) toast(ok);
        router.refresh();
      }
    });

  const onCell = (day: number, slot: string) => {
    if (adding) {
      const r = adding;
      setAdding(null);
      run(() => setPlanItem(weekStart, day, slot, r.id, props.defaultServings), `${r.title} adicionada`);
      router.replace(`/planejamento?semana=${weekStart}`, { scroll: false });
      return;
    }
    setServings(byCell.get(`${day}-${slot}`)?.servings ?? props.defaultServings);
    setPicker({ day, slot });
  };

  const filtered = useMemo(() => {
    if (!picker) return [];
    const q = normalize(query);
    const occ = SLOT_OCCASIONS[picker.slot];
    return options.filter((o) => (!onlySlot || o.occasions.some((x) => occ.includes(x))) && (!q || normalize(o.title).includes(q))).slice(0, 60);
  }, [picker, query, onlySlot, options]);

  // totais por dia
  const dayTotals = WEEKDAYS.map((_, d) => {
    const its = items.filter((i) => i.day === d);
    const complete = its.every((i) => i.recipe.kcal != null);
    return { count: its.length, kcal: its.reduce((s, i) => s + (i.recipe.kcal ?? 0), 0), protein: its.reduce((s, i) => s + (i.recipe.protein ?? 0), 0), complete };
  });

  const toggle = (key: string) => {
    const next = new Set(checked);
    const on = !next.has(key);
    if (on) next.add(key);
    else next.delete(key);
    setChecked(next);
    toggleShoppingItem(weekStart, key, on).then((r) => r.error && toast(r.error, 'error'));
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl text-forest-950">Meu planejamento</h1>
          <div className="mt-3 flex items-center gap-2">
            <Link href={`/planejamento?semana=${props.prevWeek}`} className={buttonClass('outline', 'sm', 'px-2.5')} aria-label="Semana anterior"><ChevronLeft className="size-4" /></Link>
            <p className="min-w-44 text-center font-semibold text-forest-900">{formatDayMonth(weekStart)} a {formatDayMonth(addDays(weekStart, 6))}{props.isCurrentWeek && <span className="ml-1 text-sm font-normal text-muted">(esta semana)</span>}</p>
            <Link href={`/planejamento?semana=${props.nextWeek}`} className={buttonClass('outline', 'sm', 'px-2.5')} aria-label="Próxima semana"><ChevronRight className="size-4" /></Link>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="lime" onClick={() => setFillOpen(true)} disabled={pending}><Sparkles className="size-4" />Preencher automaticamente</Button>
          {items.length > 0 && <Button variant="ghost" onClick={() => confirm('Limpar todas as refeições desta semana?') && run(() => clearWeek(weekStart), 'Semana limpa')} disabled={pending}><Trash2 className="size-4" />Limpar</Button>}
        </div>
      </div>

      {adding && (
        <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl bg-lime-100 px-5 py-3 text-sm text-forest-900">
          <span>Toque em um espaço para adicionar <strong>{adding.title}</strong>.</span>
          <button onClick={() => setAdding(null)} aria-label="Cancelar"><X className="size-4" /></button>
        </div>
      )}
      {props.pendingBlocked && <p className="mt-6 rounded-2xl bg-tomato-100 px-5 py-3 text-sm text-tomato-500">“{props.pendingBlocked}” não é compatível com suas alergias, restrições ou ingredientes evitados, por isso não pode ser planejada.</p>}

      <div className="mt-6 flex gap-1 rounded-full bg-sand p-1 sm:w-fit print:hidden" role="tablist">
        {(['semana', 'compras'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn('flex-1 rounded-full px-5 py-2 text-sm font-semibold transition', tab === t ? 'bg-paper text-forest-900 shadow-soft' : 'text-muted')}>
            {t === 'semana' ? 'Semana' : `Lista de compras${list.sections.length ? ` (${list.sections.reduce((s, x) => s + x.items.length, 0)})` : ''}`}
          </button>
        ))}
      </div>

      {tab === 'semana' && (
        <div className={cn('mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-7', pending && 'opacity-70')}>
          {WEEKDAYS.map((name, d) => (
            <div key={name} className="rounded-3xl border border-line bg-paper p-3">
              <div className="flex items-baseline justify-between px-1">
                <p className="font-semibold text-forest-950">{name}</p>
                <p className="text-xs text-muted">{formatDayMonth(addDays(weekStart, d))}</p>
              </div>
              <div className="mt-3 space-y-2">
                {SLOTS.map((s) => {
                  const it = byCell.get(`${d}-${s.id}`);
                  return it ? (
                    <div key={s.id} className="group relative overflow-hidden rounded-2xl border border-line bg-cream">
                      <Link href={`/receitas/${it.recipe.slug}`} className="flex gap-2 p-2">
                        <RecipeCover slug={it.recipe.slug} title={it.recipe.title} tone={it.recipe.tone} imageUrl={it.recipe.image} className="size-11 shrink-0 rounded-lg" sizes="44px" />
                        <span className="min-w-0">
                          <span className="block text-[0.65rem] font-bold uppercase tracking-wider text-forest-600">{s.label}</span>
                          <span className="line-clamp-2 text-xs font-semibold leading-snug text-forest-950">{it.recipe.title}</span>
                          <span className="text-[0.65rem] text-muted">{it.servings} porç.</span>
                        </span>
                      </Link>
                      <div className="absolute right-1 top-1 flex gap-0.5 opacity-100 transition xl:opacity-0 xl:group-hover:opacity-100">
                        <button onClick={() => onCell(d, s.id)} className="grid size-6 place-items-center rounded-full bg-paper text-forest-800 shadow-soft" aria-label="Trocar"><Search className="size-3" /></button>
                        <button onClick={() => run(() => removePlanItem(weekStart, d, s.id))} className="grid size-6 place-items-center rounded-full bg-paper text-tomato-500 shadow-soft" aria-label="Remover"><X className="size-3" /></button>
                      </div>
                    </div>
                  ) : (
                    <button key={s.id} onClick={() => onCell(d, s.id)} className={cn('flex w-full items-center gap-2 rounded-2xl border border-dashed px-3 py-3 text-left text-xs font-semibold transition', adding ? 'border-lime-500 bg-lime-100 text-forest-900' : 'border-line text-muted hover:border-forest-600/40 hover:text-forest-800')}>
                      <Plus className="size-3.5" />{s.label}
                    </button>
                  );
                })}
              </div>
              {dayTotals[d].count > 0 && (
                <p className="mt-3 px-1 text-[0.7rem] text-muted">{dayTotals[d].complete ? `${Math.round(dayTotals[d].kcal)} kcal · ${Math.round(dayTotals[d].protein)} g prot. por pessoa` : 'Nutrição parcial'}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'compras' && (
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem]">
          <div>
            {list.sections.length === 0 ? (
              <p className="rounded-3xl border border-dashed border-line p-10 text-center text-muted">Adicione receitas à semana para gerar a lista de compras.</p>
            ) : (
              <div className="space-y-6">
                {list.sections.map((sec) => (
                  <section key={sec.section}>
                    <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-forest-600">{sec.section}</h2>
                    <ul className="divide-y divide-line rounded-2xl border border-line bg-paper">
                      {sec.items.map((it) => {
                        const on = checked.has(it.ingredientId);
                        return (
                          <li key={it.ingredientId}>
                            <label className="flex cursor-pointer items-start gap-3 px-4 py-3">
                              <input type="checkbox" checked={on} onChange={() => toggle(it.ingredientId)} className="mt-1 size-4 accent-forest-800" />
                              <span className={cn('flex-1', on && 'text-muted line-through')}>
                                <span className="font-medium">{it.name}</span> <span className="text-sm text-muted">— {it.display}</span>
                                <span className="block text-xs text-muted">{it.usedIn.join(', ')}</span>
                              </span>
                              {it.cost != null && <span className="text-sm tabular-nums text-muted">{formatBRL(it.cost)}</span>}
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
                {list.toTaste.length > 0 && <p className="text-sm text-muted">Confira também em casa (a gosto): {list.toTaste.join(', ')}.</p>}
                {list.optional.length > 0 && <p className="text-sm text-muted">Opcionais: {list.optional.map((o) => o.name).join(', ')}.</p>}
              </div>
            )}
          </div>
          <aside className="h-fit space-y-3 rounded-3xl bg-forest-950 p-6 text-cream lg:sticky lg:top-24">
            <ShoppingBasket className="size-6 text-lime-400" />
            <p className="text-sm text-cream/70">Custo estimado da semana</p>
            <p className="font-display text-4xl text-lime-400">{formatBRL(list.totalCost)}</p>
            <p className="text-xs text-cream/60">Soma das quantidades exatas usadas nas receitas, com preços médios por quilo. Embalagens inteiras podem custar mais.{!list.costComplete && ' Alguns itens sem preço não entraram na soma.'}</p>
            <Button variant="lime" className="w-full" onClick={() => window.print()}><Printer className="size-4" />Imprimir lista</Button>
          </aside>
        </div>
      )}

      <Modal open={!!picker} onClose={() => setPicker(null)} title={picker ? `${WEEKDAYS[picker.day]} · ${SLOTS.find((s) => s.id === picker.slot)?.label}` : ''} wide>
        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-48 flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar receita" className="pl-11" autoFocus />
          </div>
          <Select value={servings} onChange={(e) => setServings(Number(e.target.value))} className="w-36" aria-label="Porções">
            {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} {n === 1 ? 'porção' : 'porções'}</option>)}
          </Select>
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={onlySlot} onChange={(e) => setOnlySlot(e.target.checked)} className="accent-forest-800" />Só receitas indicadas para esta refeição</label>
        <ul className="mt-4 divide-y divide-line">
          {filtered.map((o) => (
            <li key={o.id}>
              <button
                className="flex w-full items-center justify-between gap-3 rounded-xl px-2 py-3 text-left hover:bg-forest-50"
                onClick={() => {
                  const p = picker!;
                  setPicker(null);
                  run(() => setPlanItem(weekStart, p.day, p.slot, o.id, servings), 'Refeição planejada');
                }}
              >
                <span>
                  <span className="font-semibold text-forest-950">{o.title}</span>
                  <span className="block text-xs text-muted">{o.minutes} min{o.kcal != null && ` · ${o.kcal} kcal`}{o.cost != null && ` · ${formatBRL(o.cost)}/porção`}</span>
                </span>
                <span className="shrink-0 rounded-full bg-lime-100 px-2 py-0.5 text-xs font-bold text-forest-900">{o.score}%</span>
              </button>
            </li>
          ))}
          {filtered.length === 0 && <li className="py-6 text-center text-sm text-muted">Nenhuma receita compatível encontrada.</li>}
        </ul>
      </Modal>

      <Modal open={fillOpen} onClose={() => setFillOpen(false)} title="Preencher a semana">
        <p className="text-sm text-muted">Completamos os espaços vazios com as receitas mais compatíveis com você, sem repetir. Depois é só trocar o que quiser.</p>
        <div className="mt-4 space-y-2">
          {SLOTS.map((s) => (
            <label key={s.id} className="flex items-center gap-3"><input type="checkbox" className="size-4 accent-forest-800" checked={fillSlots.includes(s.id)} onChange={() => setFillSlots((x) => (x.includes(s.id) ? x.filter((y) => y !== s.id) : [...x, s.id]))} />{s.label}</label>
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <Button onClick={() => { setFillOpen(false); run(() => autoFillWeek(weekStart, fillSlots), 'Semana preenchida'); }} disabled={!fillSlots.length || pending}>Preencher</Button>
        </div>
      </Modal>
    </div>
  );
}
