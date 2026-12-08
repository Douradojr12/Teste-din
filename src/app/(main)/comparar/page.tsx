import type { Metadata } from 'next';
import Link from 'next/link';
import { RecipeCover } from '@/components/recipe/RecipeCover';
import { buttonClass } from '@/components/ui/Button';
import { Select } from '@/components/ui/Field';
import { DIFFICULTY_LABEL } from '@/lib/domain/labels';
import { evaluateRecipe } from '@/lib/domain/recommend';
import { formatBRL, formatMinutes } from '@/lib/domain/units';
import { getMemberContext } from '@/lib/member';

export const metadata: Metadata = { title: 'Comparar receitas', robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ a?: string; b?: string; c?: string }> }) {
  const sp = await searchParams;
  const { recipes, bySlug, prefs, ingredientMap } = await getMemberContext('/comparar');
  const chosen = [sp.a, sp.b, sp.c].map((s) => (s ? bySlug.get(s) : undefined));
  const picked = chosen.filter((r) => r != null);
  const evals = new Map(picked.map((r) => [r.id, evaluateRecipe(r, prefs, ingredientMap)]));

  type Row = { label: string; get: (r: (typeof picked)[number]) => number | null; fmt: (v: number) => string; best: 'min' | 'max' };
  const rows: Row[] = [
    { label: 'Compatibilidade', get: (r) => (evals.get(r.id)!.allowed ? evals.get(r.id)!.score : null), fmt: (v) => `${v}%`, best: 'max' },
    { label: 'Calorias por porção', get: (r) => (r.nutrition.complete ? r.nutrition.kcal : null), fmt: (v) => `${Math.round(v)} kcal`, best: 'min' },
    { label: 'Proteínas', get: (r) => (r.nutrition.complete ? r.nutrition.protein_g : null), fmt: (v) => `${v.toFixed(1)} g`, best: 'max' },
    { label: 'Carboidratos', get: (r) => (r.nutrition.complete ? r.nutrition.carbs_g : null), fmt: (v) => `${v.toFixed(1)} g`, best: 'min' },
    { label: 'Gorduras', get: (r) => (r.nutrition.complete ? r.nutrition.fat_g : null), fmt: (v) => `${v.toFixed(1)} g`, best: 'min' },
    { label: 'Fibras', get: (r) => (r.nutrition.complete ? r.nutrition.fiber_g : null), fmt: (v) => `${v.toFixed(1)} g`, best: 'max' },
    { label: 'Custo por porção', get: (r) => (r.nutrition.costComplete ? r.nutrition.cost : null), fmt: (v) => formatBRL(v), best: 'min' },
    { label: 'Tempo total', get: (r) => r.total_minutes, fmt: (v) => formatMinutes(v), best: 'min' },
    { label: 'Ingredientes', get: (r) => r.lines.filter((l) => !l.optional).length, fmt: (v) => String(v), best: 'min' },
  ];
  const sorted = [...recipes].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));

  return (
    <div className="container-page py-10">
      <h1 className="text-4xl text-forest-950">Comparar receitas</h1>
      <p className="mt-2 text-muted">Escolha até três receitas. O melhor valor de cada linha fica destacado.</p>
      <form className="mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]" method="get">
        {(['a', 'b', 'c'] as const).map((k, i) => (
          <Select key={k} name={k} defaultValue={sp[k] ?? ''} aria-label={`Receita ${i + 1}`}>
            <option value="">Receita {i + 1}…</option>
            {sorted.map((r) => <option key={r.id} value={r.slug}>{r.title}</option>)}
          </Select>
        ))}
        <button className={buttonClass('primary')}>Comparar</button>
      </form>

      {picked.length >= 2 ? (
        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[40rem] border-separate border-spacing-0 text-sm">
            <thead>
              <tr>
                <th className="w-44" />
                {picked.map((r) => (
                  <th key={r.id} className="px-3 pb-4 text-left align-bottom font-normal">
                    <Link href={`/receitas/${r.slug}`} className="group block">
                      <RecipeCover slug={r.slug} title={r.title} tone={r.cover_tone} imageUrl={r.image_url} className="aspect-[4/3] rounded-2xl" sizes="300px" />
                      <span className="mt-2 block font-display text-lg text-forest-950 group-hover:text-forest-700">{r.title}</span>
                      <span className="text-xs text-muted">{DIFFICULTY_LABEL[r.difficulty]} · rende {r.servings}</span>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const vals = picked.map((r) => row.get(r));
                const nums = vals.filter((v): v is number => v != null);
                const best = nums.length > 1 ? (row.best === 'min' ? Math.min(...nums) : Math.max(...nums)) : null;
                return (
                  <tr key={row.label} className="[&>td]:border-t [&>td]:border-line">
                    <td className="py-3 pr-3 font-semibold text-forest-950">{row.label}</td>
                    {vals.map((v, i) => (
                      <td key={i} className="px-3 py-3">
                        {v == null ? <span className="text-muted">{row.label === 'Compatibilidade' ? 'Incompatível' : '—'}</span> : <span className={v === best ? 'rounded-full bg-lime-300 px-2.5 py-1 font-bold text-forest-950' : ''}>{row.fmt(v)}</span>}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-4 text-xs text-muted">Valores por porção, calculados pela tabela TACO; custo estimado com preços médios. “Melhor” segue um critério simples (menos calorias, mais proteína, menor custo e tempo) e pode não ser o melhor para o seu objetivo.</p>
        </div>
      ) : (
        <p className="mt-10 rounded-3xl border border-dashed border-line p-10 text-center text-muted">Escolha pelo menos duas receitas para comparar.</p>
      )}
    </div>
  );
}
