'use client';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { buttonClass } from '@/components/ui/Button';
import { cn } from '@/components/ui/cn';
import { Input, Select } from '@/components/ui/Field';

export interface Option { id: string; label: string }

export function FilterForm({ categories, occasions, methods, showCompat }: { categories: Option[]; occasions: Option[]; methods: Option[]; showCompat: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const apply = () => {
    const fd = new FormData(formRef.current!);
    const params = new URLSearchParams();
    for (const [k, v] of fd.entries()) if (typeof v === 'string' && v.trim()) params.set(k, v.trim());
    if (sp.get('incompativeis')) params.set('incompativeis', '1');
    start(() => router.replace(`${pathname}${params.size ? `?${params}` : ''}`, { scroll: false }));
  };
  const debounced = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(apply, 350);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const active = ['categoria', 'ocasiao', 'metodo', 'dificuldade', 'kcal', 'proteina', 'custo', 'tempo', 'porcoes', 'ingrediente'].filter((k) => sp.get(k)).length;
  const v = (k: string) => sp.get(k) ?? '';

  return (
    <form ref={formRef} onSubmit={(e) => (e.preventDefault(), apply())} className={cn('space-y-3 transition-opacity', pending && 'opacity-70')} role="search">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input name="q" defaultValue={v('q')} onChange={debounced} placeholder="Buscar por nome da receita" className="pl-11" aria-label="Buscar receita" />
        </div>
        <button type="button" onClick={() => setOpen((o) => !o)} className={buttonClass(active ? 'primary' : 'outline', 'md', 'shrink-0')} aria-expanded={open}>
          <SlidersHorizontal className="size-4" /> Filtros{active ? ` (${active})` : ''}
        </button>
      </div>
      <div className={cn('grid gap-3 rounded-3xl border border-line bg-paper p-4 sm:grid-cols-2 lg:grid-cols-4', !open && 'hidden')}>
        <Field label="Ingrediente"><Input name="ingrediente" defaultValue={v('ingrediente')} onChange={debounced} placeholder="ex.: frango" /></Field>
        <Field label="Categoria"><Select name="categoria" defaultValue={v('categoria')} onChange={apply}><option value="">Todas</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</Select></Field>
        <Field label="Ocasião"><Select name="ocasiao" defaultValue={v('ocasiao')} onChange={apply}><option value="">Todas</option>{occasions.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</Select></Field>
        <Field label="Modo de preparo"><Select name="metodo" defaultValue={v('metodo')} onChange={apply}><option value="">Todos</option>{methods.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</Select></Field>
        <Field label="Dificuldade"><Select name="dificuldade" defaultValue={v('dificuldade')} onChange={apply}><option value="">Todas</option><option value="facil">Fácil</option><option value="media">Média</option><option value="dificil">Difícil</option></Select></Field>
        <Field label="Calorias por porção"><Select name="kcal" defaultValue={v('kcal')} onChange={apply}><option value="">Qualquer</option>{[200, 300, 400, 500, 600].map((n) => <option key={n} value={n}>Até {n} kcal</option>)}</Select></Field>
        <Field label="Proteína por porção"><Select name="proteina" defaultValue={v('proteina')} onChange={apply}><option value="">Qualquer</option>{[10, 15, 20, 30, 40].map((n) => <option key={n} value={n}>Pelo menos {n} g</option>)}</Select></Field>
        <Field label="Custo por porção"><Select name="custo" defaultValue={v('custo')} onChange={apply}><option value="">Qualquer</option>{[3, 5, 8, 10, 15].map((n) => <option key={n} value={n}>Até R$ {n}</option>)}</Select></Field>
        <Field label="Tempo de preparo"><Select name="tempo" defaultValue={v('tempo')} onChange={apply}><option value="">Qualquer</option>{[10, 15, 20, 30, 45, 60].map((n) => <option key={n} value={n}>Até {n} min</option>)}</Select></Field>
        <Field label="Rendimento"><Select name="porcoes" defaultValue={v('porcoes')} onChange={apply}><option value="">Qualquer</option>{[2, 4, 6].map((n) => <option key={n} value={n}>{n} porções ou mais</option>)}</Select></Field>
        <Field label="Ordenar por"><Select name="ordem" defaultValue={v('ordem')} onChange={apply}>
          {showCompat && <option value="">Compatibilidade</option>}
          <option value={showCompat ? 'relevancia' : ''}>Destaques</option>
          <option value="kcal">Menos calorias</option><option value="proteina">Mais proteína</option><option value="custo">Menor custo</option><option value="tempo">Mais rápidas</option>
        </Select></Field>
        <div className="flex items-end">
          <button type="button" onClick={() => { formRef.current?.reset(); start(() => router.replace(pathname, { scroll: false })); }} className={buttonClass('ghost', 'md', 'w-full')}><X className="size-4" />Limpar filtros</button>
        </div>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs font-semibold text-muted">
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
}
