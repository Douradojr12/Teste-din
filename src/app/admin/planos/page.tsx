import { Input, Label, Textarea } from '@/components/ui/Field';
import { savePlan } from '@/lib/actions/admin';
import { createClient } from '@/lib/supabase/server';
import { AdminForm } from '../AdminForm';
import { AdminTitle } from '../ui';

export const metadata = { title: 'Planos' };

type Plan = { id: string; name: string; price_cents: number; interval_months: number; description: string; features: string[]; active: boolean; highlight: boolean; sort: number };

function Fields({ p }: { p?: Plan }) {
  return (
    <>
      <div><Label>Id</Label><Input name="id" defaultValue={p?.id} readOnly={!!p} required /></div>
      <div><Label>Nome</Label><Input name="name" defaultValue={p?.name} required /></div>
      <div><Label>Preço total (R$)</Label><Input name="price" defaultValue={p ? (p.price_cents / 100).toFixed(2) : ''} inputMode="decimal" required /></div>
      <div><Label>Cobrança a cada (meses)</Label><Input name="interval_months" type="number" min={1} max={12} defaultValue={p?.interval_months ?? 1} required /></div>
      <div className="md:col-span-4"><Label>Descrição</Label><Input name="description" defaultValue={p?.description} /></div>
      <div className="md:col-span-4"><Label hint="um por linha">Benefícios</Label><Textarea name="features" defaultValue={p?.features.join('\n')} /></div>
      <div className="flex flex-wrap items-center gap-5 md:col-span-4">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} className="accent-forest-800" />Ativo (aparece no site)</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="highlight" defaultChecked={p?.highlight} className="accent-forest-800" />Destacado</label>
        <label className="flex items-center gap-2 text-sm">Ordem <Input name="sort" type="number" defaultValue={p?.sort ?? 0} className="w-20 py-1.5" /></label>
      </div>
    </>
  );
}

export default async function Page() {
  const db = await createClient();
  const { data } = await db.from('plans').select('*').order('sort');
  return (
    <div className="max-w-4xl">
      <AdminTitle title="Planos" description="Mudanças de preço valem para novas assinaturas. Quem já assina continua com o valor contratado no Mercado Pago." />
      <div className="space-y-4">
        {data?.map((p) => <div key={p.id} className="rounded-2xl border border-line bg-paper p-5"><AdminForm action={savePlan} className="grid gap-3 md:grid-cols-4"><Fields p={p} /></AdminForm></div>)}
        <div className="rounded-2xl border border-dashed border-line bg-paper p-5"><p className="mb-3 font-semibold text-forest-950">Novo plano</p><AdminForm action={savePlan} className="grid gap-3 md:grid-cols-4" submit="Criar plano"><Fields /></AdminForm></div>
      </div>
    </div>
  );
}
