import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { buttonClass } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { formatBRL } from '@/lib/domain/units';
import { createClient } from '@/lib/supabase/server';
import { AdminTitle, Table } from '../ui';
import { StatusToggle } from './StatusToggle';

export const metadata = { title: 'Receitas' };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const db = await createClient();
  let query = db.from('recipes').select('id, slug, title, status, is_free, featured, servings, updated_at').order('title');
  if (q) query = query.ilike('title', `%${q.replace(/[%_]/g, '')}%`);
  const [{ data }, { data: nut }] = await Promise.all([query, db.from('recipe_nutrition').select('recipe_id, kcal, protein_g, cost_per_serving, nutrition_complete')]);
  const n = new Map((nut ?? []).map((x) => [x.recipe_id, x]));
  return (
    <div>
      <AdminTitle title="Receitas" description={`${data?.length ?? 0} receitas. A nutrição é recalculada a partir dos ingredientes a cada consulta.`} action={<Link href="/admin/receitas/nova" className={buttonClass('primary')}>Nova receita</Link>} />
      <form className="mb-4 max-w-sm"><Input name="q" defaultValue={q} placeholder="Buscar pelo título" /></form>
      <Table head={['Receita', 'Situação', 'Por porção', 'Custo', '']}>
        {data?.map((r) => {
          const x = n.get(r.id);
          return (
            <tr key={r.id}>
              <td>
                <Link href={`/admin/receitas/${r.id}`} className="font-semibold text-forest-950 hover:underline">{r.title}</Link>
                <span className="ml-2 inline-flex gap-1">{r.is_free && <Badge tone="lime">grátis</Badge>}{r.featured && <Badge tone="honey">destaque</Badge>}</span>
              </td>
              <td><StatusToggle id={r.id} status={r.status} /></td>
              <td>{x?.nutrition_complete ? `${Math.round(Number(x.kcal))} kcal · ${Number(x.protein_g).toFixed(0)} g prot.` : <Badge tone="tomato">incompleta</Badge>}</td>
              <td>{x?.cost_per_serving != null ? formatBRL(Number(x.cost_per_serving)) : '—'}</td>
              <td className="text-right"><Link href={`/receitas/${r.slug}`} className="text-xs font-semibold text-forest-700 hover:underline" target="_blank">ver no site</Link></td>
            </tr>
          );
        })}
      </Table>
    </div>
  );
}
