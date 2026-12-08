'use client';
import { Search, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { cn } from '@/components/ui/cn';
import { normalize } from '@/lib/domain/text';

export function PantryPicker({ ingredients, selected }: { ingredients: { id: string; name: string }[]; selected: string[] }) {
  const router = useRouter();
  const [sel, setSel] = useState<string[]>(selected);
  const [q, setQ] = useState('');
  const [pending, start] = useTransition();
  const names = useMemo(() => new Map(ingredients.map((i) => [i.id, i.name])), [ingredients]);
  const matches = useMemo(() => {
    const n = normalize(q);
    return n ? ingredients.filter((i) => normalize(i.name).includes(n) && !sel.includes(i.id)).slice(0, 12) : [];
  }, [q, ingredients, sel]);
  const apply = (list: string[]) => start(() => router.replace(list.length ? `/tenho-em-casa?i=${list.join(',')}` : '/tenho-em-casa', { scroll: false }));
  const add = (id: string) => {
    const next = [...sel, id];
    setSel(next);
    setQ('');
    apply(next);
  };
  const remove = (id: string) => {
    const next = sel.filter((x) => x !== id);
    setSel(next);
    apply(next);
  };
  return (
    <div className={cn('rounded-3xl border border-line bg-paper p-5', pending && 'opacity-80')}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && matches[0] && (e.preventDefault(), add(matches[0].id))} placeholder="Digite um ingrediente que você tem (ex.: ovo)" className="pl-11" aria-label="Adicionar ingrediente" />
        {matches.length > 0 && (
          <ul className="absolute inset-x-0 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-2xl border border-line bg-paper p-1 shadow-lift">
            {matches.map((m) => <li key={m.id}><button onClick={() => add(m.id)} className="w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-forest-50">{m.name}</button></li>)}
          </ul>
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {sel.map((id) => (
          <span key={id} className="inline-flex items-center gap-1 rounded-full bg-forest-900 py-1.5 pl-3.5 pr-1.5 text-sm text-cream">
            {names.get(id)}
            <button onClick={() => remove(id)} className="grid size-5 place-items-center rounded-full hover:bg-cream/20" aria-label={`Remover ${names.get(id)}`}><X className="size-3" /></button>
          </span>
        ))}
        {!sel.length && <p className="text-sm text-muted">Nenhum ingrediente ainda. Temperos básicos (sal, azeite, alho, cebola…) já contamos como disponíveis.</p>}
        {sel.length > 0 && <Button variant="ghost" size="sm" onClick={() => { setSel([]); apply([]); }}>Limpar</Button>}
      </div>
    </div>
  );
}
