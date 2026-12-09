'use client';
import { ArrowLeft, ArrowRight, Check, Plus, Search, ShieldAlert, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import { Button } from '@/components/ui/Button';
import { Chip, OptionCard } from '@/components/ui/Chip';
import { FormMessage, Input, Label } from '@/components/ui/Field';
import { cn } from '@/components/ui/cn';
import { ALLERGENS, BUDGETS, GOALS, METHODS, OCCASIONS, PORTIONS, RESTRICTIONS, TIMES } from '@/lib/domain/labels';
import { normalize } from '@/lib/domain/text';
import type { UserPreferences } from '@/lib/domain/types';
import { savePreferences, type PreferencesInput } from './actions';

export interface PickerIngredient { id: string; name: string; section: string }

const STEPS = ['Paladar', 'Objetivo', 'Momentos', 'Porções', 'Orçamento', 'Tempo', 'Preparo'] as const;
type Mark = 'gosto' | 'nao' | 'evitar';

function toggle<T>(list: T[], v: T) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

function TagInput({ id, values, onChange, placeholder }: { id: string; values: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [text, setText] = useState('');
  const add = () => {
    const t = text.trim();
    if (t && !values.some((v) => normalize(v) === normalize(t)) && values.length < 30) onChange([...values, t.slice(0, 60)]);
    setText('');
  };
  return (
    <div>
      <div className="flex gap-2">
        <Input id={id} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add())} placeholder={placeholder} maxLength={60} />
        <Button type="button" variant="secondary" onClick={add} aria-label="Adicionar"><Plus className="size-4" /></Button>
      </div>
      {values.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {values.map((v) => (
            <span key={v} className="inline-flex items-center gap-1 rounded-full bg-forest-100 py-1 pl-3 pr-1 text-sm text-forest-900">
              {v}
              <button type="button" onClick={() => onChange(values.filter((x) => x !== v))} className="grid size-6 place-items-center rounded-full hover:bg-forest-50" aria-label={`Remover ${v}`}><X className="size-3.5" /></button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function PreferencesWizard({ initial, ingredients, mode }: { initial: UserPreferences; ingredients: PickerIngredient[]; mode: 'onboarding' | 'edit' }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [p, setP] = useState<UserPreferences>(initial);
  const [query, setQuery] = useState('');
  const [mark, setMark] = useState<Mark>('gosto');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  const set = <K extends keyof UserPreferences>(k: K, v: UserPreferences[K]) => {
    setSaved(false);
    setP((s) => ({ ...s, [k]: v }));
  };

  const budgetPreset = BUDGETS.find((b) => b.min === (p.budget_min ?? -1) && b.max === p.budget_max)?.id ?? (p.budget_min == null && p.budget_max == null ? 'livre' : 'custom');
  const [customBudget, setCustomBudget] = useState(budgetPreset === 'custom');

  const sections = useMemo(() => {
    const q = normalize(query);
    const map = new Map<string, PickerIngredient[]>();
    for (const i of ingredients) {
      if (q && !normalize(i.name).includes(q)) continue;
      map.set(i.section, [...(map.get(i.section) ?? []), i]);
    }
    return [...map.entries()];
  }, [ingredients, query]);

  const markOf = (id: string): Mark | null =>
    p.liked_ingredients.includes(id) ? 'gosto' : p.disliked_ingredients.includes(id) ? 'nao' : p.avoid_ingredients.includes(id) ? 'evitar' : null;

  const clickIngredient = (id: string) => {
    const current = markOf(id);
    const clear = (l: string[]) => l.filter((x) => x !== id);
    const next = { liked_ingredients: clear(p.liked_ingredients), disliked_ingredients: clear(p.disliked_ingredients), avoid_ingredients: clear(p.avoid_ingredients) };
    if (current !== mark) {
      if (mark === 'gosto') next.liked_ingredients.push(id);
      if (mark === 'nao') next.disliked_ingredients.push(id);
      if (mark === 'evitar') next.avoid_ingredients.push(id);
    }
    setSaved(false);
    setP((s) => ({ ...s, ...next }));
  };

  const submit = () => {
    setError(null);
    start(async () => {
      const payload: PreferencesInput = { ...p, goal: p.goal as PreferencesInput['goal'] } as PreferencesInput;
      const res = await savePreferences(payload);
      if (res.error) return setError(res.error);
      if (mode === 'onboarding') router.push('/painel?bemvindo=1');
      else {
        setSaved(true);
        router.refresh();
      }
    });
  };

  const isLast = step === STEPS.length - 1;
  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="mx-auto max-w-3xl">
      {/* progresso */}
      <div className="sticky top-16 z-30 -mx-4 bg-cream/90 px-4 pb-4 pt-2 backdrop-blur md:top-[4.5rem]">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-forest-900">Etapa {step + 1} de {STEPS.length} · {STEPS[step]}</span>
          <span className="text-muted">{Math.round(progress)}%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand">
          <div className="h-full rounded-full bg-gradient-to-r from-forest-700 to-lime-500 transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
        <ol className="mt-3 hidden gap-1 sm:flex">
          {STEPS.map((s, i) => (
            <li key={s} className="flex-1">
              <button type="button" onClick={() => (mode === 'edit' || i < step) && setStep(i)} disabled={mode === 'onboarding' && i > step} className={cn('w-full rounded-full px-2 py-1 text-xs font-semibold transition', i === step ? 'bg-forest-900 text-cream' : i < step ? 'text-forest-700 hover:bg-forest-100' : 'text-muted')}>
                {i < step && <Check className="mr-0.5 inline size-3" />}{s}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div key={step} className="animate-fade-up pt-4">
        {step === 0 && (
          <div className="space-y-10">
            <section>
              <h2 className="text-3xl text-forest-950">O que você gosta de comer?</h2>
              <p className="mt-2 text-muted">Escolha o tipo de marcação e toque nos ingredientes. Toque de novo para desmarcar.</p>
              <div className="mt-5 flex flex-wrap gap-2" role="radiogroup" aria-label="Tipo de marcação">
                {([['gosto', 'Gosto', 'bg-forest-800'], ['nao', 'Não gosto', 'bg-honey-500'], ['evitar', 'Prefiro evitar', 'bg-tomato-500']] as const).map(([id, label, dot]) => (
                  <button key={id} type="button" role="radio" aria-checked={mark === id} onClick={() => setMark(id)} className={cn('inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition', mark === id ? 'border-forest-900 bg-paper ring-2 ring-forest-900' : 'border-line bg-paper text-muted')}>
                    <span className={cn('size-2.5 rounded-full', dot)} />{label}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-sm text-muted">
                <strong className="font-semibold text-forest-900">Não gosto:</strong> a receita só é sugerida depois de todas as que não levam o ingrediente, e avisa qual é.{' '}
                <strong className="font-semibold text-forest-900">Prefiro evitar:</strong> a receita nunca é sugerida.
              </p>
              <div className="relative mt-4">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
                <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar ingrediente" className="pl-11" aria-label="Buscar ingrediente" />
              </div>
              <div className="mt-4 max-h-[26rem] space-y-5 overflow-y-auto rounded-2xl border border-line bg-paper p-4">
                {sections.length === 0 && <p className="text-sm text-muted">Nenhum ingrediente encontrado. Adicione abaixo em texto livre.</p>}
                {sections.map(([section, list]) => (
                  <div key={section}>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{section}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {list.map((i) => {
                        const m = markOf(i.id);
                        return (
                          <button key={i.id} type="button" onClick={() => clickIngredient(i.id)} aria-pressed={!!m} className={cn('rounded-full border px-3 py-1.5 text-sm transition active:scale-95', m === 'gosto' && 'border-forest-800 bg-forest-800 text-cream', m === 'nao' && 'border-honey-500 bg-honey-100 text-cacao-600 line-through decoration-1', m === 'evitar' && 'border-tomato-500 bg-tomato-100 text-tomato-500 line-through decoration-1', !m && 'border-line hover:border-forest-600/40')}>
                            {i.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">
                {p.liked_ingredients.length} gosto · {p.disliked_ingredients.length} não gosto · {p.avoid_ingredients.length} evitar. Ingredientes marcados como “evitar” nunca aparecem nas recomendações.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div><Label htmlFor="custom-liked">Outros que você gosta</Label><TagInput id="custom-liked" values={p.custom_liked} onChange={(v) => set('custom_liked', v)} placeholder="ex.: manjericão" /></div>
                <div><Label htmlFor="custom-avoid">Outros que quer evitar</Label><TagInput id="custom-avoid" values={p.custom_avoid} onChange={(v) => set('custom_avoid', v)} placeholder="ex.: coentro" /></div>
              </div>
            </section>

            <section className="rounded-3xl border-2 border-tomato-500/30 bg-tomato-100/40 p-5 sm:p-6">
              <h3 className="flex items-center gap-2 text-2xl text-forest-950"><ShieldAlert className="size-6 text-tomato-500" />Alergias alimentares</h3>
              <p className="mt-1 text-sm text-muted">Regra obrigatória: receitas com esses alérgenos nunca serão recomendadas. Confira sempre os rótulos dos produtos que comprar.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {ALLERGENS.map((a) => <Chip key={a.id} tone="tomato" selected={p.allergies.includes(a.id)} onClick={() => set('allergies', toggle(p.allergies, a.id))}>{a.label}</Chip>)}
              </div>
            </section>

            <section>
              <h3 className="text-2xl text-forest-950">Restrições alimentares</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {RESTRICTIONS.map((r) => <Chip key={r.id} selected={p.restrictions.includes(r.id)} onClick={() => set('restrictions', toggle(p.restrictions, r.id))}>{r.label}</Chip>)}
              </div>
              <p className="mt-3 text-sm text-muted">
                Restrições tiram as receitas do seu cardápio. <strong className="font-semibold text-forest-900">Pescetariano</strong> não come carnes nem frango, só peixes e frutos do mar; <strong className="font-semibold text-forest-900">vegetariano</strong> não come nenhuma carne nem peixe. Se você só não gosta de algum alimento, marque em &ldquo;Não gosto&rdquo;.
              </p>
            </section>

            <section className="grid gap-8 sm:grid-cols-2">
              <div>
                <h3 className="text-2xl text-forest-950">Doce ou salgado?</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {([['doce', 'Prefiro doces'], ['salgado', 'Prefiro salgados'], ['ambos', 'Gosto dos dois']] as const).map(([id, l]) => <Chip key={id} selected={p.taste === id} onClick={() => set('taste', id)}>{l}</Chip>)}
                </div>
              </div>
              <div>
                <h3 className="text-2xl text-forest-950">Tipo de receita</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {([['simples', 'Simples'], ['elaboradas', 'Mais elaboradas'], ['tanto_faz', 'Tanto faz']] as const).map(([id, l]) => <Chip key={id} selected={p.complexity === id} onClick={() => set('complexity', id)}>{l}</Chip>)}
                </div>
              </div>
            </section>
          </div>
        )}

        {step === 1 && (
          <section>
            <h2 className="text-3xl text-forest-950">Qual é o seu principal objetivo com a alimentação?</h2>
            <p className="mt-2 text-muted">Usamos isso para ordenar as sugestões. Não substitui acompanhamento profissional.</p>
            <div className="mt-6 grid gap-3">
              {GOALS.map((g) => <OptionCard key={g.id} selected={p.goal === g.id} onClick={() => set('goal', g.id)} title={g.label} />)}
            </div>
          </section>
        )}

        {step === 2 && (
          <section>
            <h2 className="text-3xl text-forest-950">Para quais momentos você quer receitas?</h2>
            <p className="mt-2 text-muted">Escolha quantos quiser.</p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {OCCASIONS.map((o) => (
                <button key={o.id} type="button" onClick={() => set('occasions', toggle(p.occasions, o.id))} aria-pressed={p.occasions.includes(o.id)} className={cn('flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition active:scale-[0.97]', p.occasions.includes(o.id) ? 'border-forest-800 bg-forest-900 text-cream' : 'border-line bg-paper hover:border-forest-600/40')}>
                  <span className="text-2xl" aria-hidden>{o.icon}</span>
                  <span className="font-semibold">{o.label}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-8">
            <div>
              <h2 className="text-3xl text-forest-950">Qual tamanho de porção você prefere?</h2>
              <div className="mt-6 grid gap-3">
                {PORTIONS.map((o) => (
                  <OptionCard key={o.id} selected={p.portion_size === o.id} onClick={() => set('portion_size', o.id)} title={o.label} description={o.id === 'pequena' ? 'Cerca de 25% menos que a porção da receita.' : o.id === 'grande' ? 'Cerca de 35% a mais que a porção da receita.' : o.id === 'media' ? 'A porção definida em cada receita.' : 'Você ajusta em cada receita.'} />
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-2xl text-forest-950">Para quantas pessoas você costuma cozinhar?</h3>
              <div className="mt-4 flex items-center gap-4">
                <Button type="button" variant="outline" onClick={() => set('default_servings', Math.max(1, p.default_servings - 1))} aria-label="Menos">−</Button>
                <span className="w-24 text-center font-display text-4xl text-forest-950">{p.default_servings}</span>
                <Button type="button" variant="outline" onClick={() => set('default_servings', Math.min(12, p.default_servings + 1))} aria-label="Mais">+</Button>
                <span className="text-muted">{p.default_servings === 1 ? 'porção' : 'porções'}</span>
              </div>
            </div>
          </section>
        )}

        {step === 4 && (
          <section>
            <h2 className="text-3xl text-forest-950">Quanto quer gastar por porção?</h2>
            <p className="mt-2 text-muted">Usamos o custo estimado de cada receita, calculado com preços médios de mercado.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {BUDGETS.map((b) => (
                <Chip key={b.id} selected={!customBudget && budgetPreset === b.id} onClick={() => { setCustomBudget(false); setSaved(false); setP((s) => ({ ...s, budget_min: b.min, budget_max: b.max })); }}>{b.label}</Chip>
              ))}
              <Chip selected={!customBudget && budgetPreset === 'livre'} onClick={() => { setCustomBudget(false); setSaved(false); setP((s) => ({ ...s, budget_min: null, budget_max: null })); }}>Sem limite</Chip>
              <Chip selected={customBudget} onClick={() => setCustomBudget(true)}>Definir valor</Chip>
            </div>
            {customBudget && (
              <div className="mt-6 grid max-w-md animate-fade-in grid-cols-2 gap-4">
                <div><Label htmlFor="bmin">Mínimo (R$)</Label><Input id="bmin" type="number" min={0} max={500} step="0.5" inputMode="decimal" value={p.budget_min ?? ''} onChange={(e) => set('budget_min', e.target.value === '' ? null : Number(e.target.value))} /></div>
                <div><Label htmlFor="bmax">Máximo (R$)</Label><Input id="bmax" type="number" min={0} max={500} step="0.5" inputMode="decimal" value={p.budget_max ?? ''} onChange={(e) => set('budget_max', e.target.value === '' ? null : Number(e.target.value))} /></div>
              </div>
            )}
          </section>
        )}

        {step === 5 && (
          <section>
            <h2 className="text-3xl text-forest-950">Quanto tempo você tem para cozinhar?</h2>
            <p className="mt-2 text-muted">Consideramos preparo e cozimento (sem contar tempo de geladeira).</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {TIMES.map((t) => (
                <OptionCard key={t.id} selected={(p.max_minutes ?? 0) === t.id} onClick={() => set('max_minutes', t.id === 0 ? null : t.id)} title={t.label} />
              ))}
            </div>
          </section>
        )}

        {step === 6 && (
          <section>
            <h2 className="text-3xl text-forest-950">Como você prefere preparar?</h2>
            <p className="mt-2 text-muted">Marque os utensílios que tem e gosta de usar. Se não marcar nenhum, consideramos todos.</p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {METHODS.map((m) => (
                <button key={m.id} type="button" onClick={() => set('methods', toggle(p.methods, m.id))} aria-pressed={p.methods.includes(m.id)} className={cn('flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition active:scale-[0.97]', p.methods.includes(m.id) ? 'border-forest-800 bg-forest-900 text-cream' : 'border-line bg-paper hover:border-forest-600/40')}>
                  <span className="text-2xl" aria-hidden>{m.icon}</span>
                  <span className="font-semibold">{m.label}</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="mt-10 space-y-4">
        <FormMessage error={error} success={saved ? 'Preferências salvas. Suas recomendações já foram atualizadas.' : null} />
        <div className="flex items-center justify-between gap-3">
          <Button type="button" variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={step === 0}><ArrowLeft className="size-4" />Voltar</Button>
          <div className="flex gap-2">
            {mode === 'edit' && !isLast && <Button type="button" variant="outline" onClick={submit} disabled={pending}>{pending ? 'Salvando…' : 'Salvar'}</Button>}
            {isLast ? (
              <Button type="button" size="lg" onClick={submit} disabled={pending}>{pending ? 'Salvando…' : mode === 'onboarding' ? 'Ver minhas receitas' : 'Salvar preferências'}<Check className="size-4" /></Button>
            ) : (
              <Button type="button" size="lg" onClick={() => { setStep((s) => s + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Continuar<ArrowRight className="size-4" /></Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
