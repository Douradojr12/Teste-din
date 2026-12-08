import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { buttonClass } from '@/components/ui/Button';
import { Input, Label, Select } from '@/components/ui/Field';
import { saveIngredient } from '@/lib/actions/admin';
import { ALLERGENS } from '@/lib/domain/labels';
import { formatBRL } from '@/lib/domain/units';
import { createClient } from '@/lib/supabase/server';
import { AdminForm } from '../AdminForm';
import { AdminTitle, Table } from '../ui';

export const metadata = { title: 'Ingredientes' };

const SECTIONS = ['Hortifrúti', 'Carnes e aves', 'Peixes', 'Ovos e laticínios', 'Grãos e cereais', 'Mercearia', 'Temperos', 'Congelados'];

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; editar?: string }> }) {
  const sp = await searchParams;
  const db = await createClient();
  const { data } = await db.from('ingredients').select('*').order('name');
  const list = (data ?? []).filter((i) => !sp.q || i.name.toLowerCase().includes(sp.q.toLowerCase()));
  const editing = sp.editar === 'novo' ? null : data?.find((i) => i.id === sp.editar);
  const showForm = sp.editar === 'novo' || !!editing;
  const v = (n: unknown) => (n == null ? '' : String(n));

  return (
    <div>
      <AdminTitle title="Ingredientes e preços" description="Composição por 100 g (TACO 4ª ed. sempre que existir), unidades caseiras em gramas e preço médio por kg. Alterações recalculam nutrição e custo de todas as receitas." action={<Link href="/admin/ingredientes?editar=novo" className={buttonClass('primary')}>Novo ingrediente</Link>} />
      {showForm && (
        <div className="mb-8 rounded-3xl border border-line bg-paper p-6">
          <h2 className="mb-4 text-xl text-forest-950">{editing ? `Editar: ${editing.name}` : 'Novo ingrediente'}</h2>
          <AdminForm action={saveIngredient} className="grid gap-4 md:grid-cols-4">
            {!editing && <input type="hidden" name="new" value="1" />}
            <div><Label>Id (slug)</Label><Input name="id" defaultValue={editing?.id} readOnly={!!editing} required pattern="[a-z0-9\-]{2,60}" /></div>
            <div className="md:col-span-2"><Label>Nome</Label><Input name="name" defaultValue={editing?.name} required /></div>
            <div><Label>Seção do mercado</Label><Select name="shopping_section" defaultValue={editing?.shopping_section ?? 'Mercearia'}>{SECTIONS.map((s) => <option key={s}>{s}</option>)}</Select></div>
            <div><Label>Fonte</Label><Select name="source" defaultValue={editing?.source ?? 'taco'}><option value="taco">TACO</option><option value="usda">USDA</option><option value="rotulo">Rótulo</option></Select></div>
            <div className="md:col-span-3"><Label hint="ex.: TACO 4ª ed., item 409">Referência da fonte</Label><Input name="source_ref" defaultValue={editing?.source_ref} required /></div>
            <div><Label>kcal /100 g</Label><Input name="kcal" defaultValue={v(editing?.kcal)} inputMode="decimal" /></div>
            <div><Label>Proteína g</Label><Input name="protein_g" defaultValue={v(editing?.protein_g)} inputMode="decimal" /></div>
            <div><Label>Carboidrato g</Label><Input name="carbs_g" defaultValue={v(editing?.carbs_g)} inputMode="decimal" /></div>
            <div><Label>Gordura g</Label><Input name="fat_g" defaultValue={v(editing?.fat_g)} inputMode="decimal" /></div>
            <div><Label>Fibra g</Label><Input name="fiber_g" defaultValue={v(editing?.fiber_g)} inputMode="decimal" /></div>
            <div><Label>Preço R$/kg</Label><Input name="price_per_kg" defaultValue={v(editing?.price_per_kg)} inputMode="decimal" /></div>
            <div className="md:col-span-2"><Label hint='JSON, ex.: {"un": 50, "colher_sopa": 15}'>Unidades (g por unidade)</Label><Input name="unit_grams" defaultValue={JSON.stringify(editing?.unit_grams ?? {})} className="font-mono text-xs" /></div>
            <fieldset className="md:col-span-4"><legend className="mb-1 text-sm font-semibold text-forest-900">Alérgenos</legend><div className="flex flex-wrap gap-3">{ALLERGENS.map((a) => <label key={a.id} className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="allergens" value={a.id} defaultChecked={editing?.allergens.includes(a.id)} className="accent-forest-800" />{a.label}</label>)}</div></fieldset>
            <div className="md:col-span-2"><Label hint="separadas por vírgula: aves, carne_vermelha, porco, peixe, frutos_do_mar, lactose, gelatina, origem_animal">Marcadores de dieta</Label><Input name="diet_flags" defaultValue={editing?.diet_flags.join(', ')} /></div>
            <div className="md:col-span-2"><Label hint="separados por vírgula">Sinônimos</Label><Input name="aliases" defaultValue={editing?.aliases.join(', ')} /></div>
          </AdminForm>
        </div>
      )}
      <form className="mb-4 max-w-sm"><Input name="q" defaultValue={sp.q} placeholder="Buscar ingrediente" /></form>
      <Table head={['Ingrediente', 'Fonte', 'kcal', 'P / C / G', 'Preço/kg', '']}>
        {list.map((i) => (
          <tr key={i.id}>
            <td><span className="font-medium">{i.name}</span>{i.allergens.length > 0 && <span className="ml-2 text-xs text-tomato-500">{i.allergens.join(', ')}</span>}</td>
            <td><Badge tone={i.source === 'taco' ? 'forest' : 'honey'}>{i.source.toUpperCase()}</Badge> <span className="text-xs text-muted">{i.source_ref}</span></td>
            <td>{i.kcal ?? <Badge tone="tomato">sem dado</Badge>}</td>
            <td className="tabular-nums">{v(i.protein_g)} / {v(i.carbs_g)} / {v(i.fat_g)}</td>
            <td>{i.price_per_kg != null ? formatBRL(Number(i.price_per_kg)) : '—'}</td>
            <td><Link href={`/admin/ingredientes?editar=${i.id}`} className="text-sm font-semibold text-forest-700 hover:underline">Editar</Link></td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
