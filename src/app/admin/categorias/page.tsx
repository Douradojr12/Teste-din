import { Input, Label } from '@/components/ui/Field';
import { saveCategory } from '@/lib/actions/admin';
import { createClient } from '@/lib/supabase/server';
import { AdminForm } from '../AdminForm';
import { AdminTitle } from '../ui';

export const metadata = { title: 'Categorias' };

function Fields({ c }: { c?: { id: string; name: string; description: string; sort: number } }) {
  return (
    <>
      <div><Label>Id</Label><Input name="id" defaultValue={c?.id} readOnly={!!c} required pattern="[a-z0-9\-]{2,40}" /></div>
      <div><Label>Nome</Label><Input name="name" defaultValue={c?.name} required /></div>
      <div className="md:col-span-2"><Label>Descrição</Label><Input name="description" defaultValue={c?.description} /></div>
      <div><Label>Ordem</Label><Input name="sort" type="number" defaultValue={c?.sort ?? 99} /></div>
    </>
  );
}

export default async function Page() {
  const db = await createClient();
  const [{ data }, { data: counts }] = await Promise.all([db.from('categories').select('*').order('sort'), db.from('recipe_categories').select('category_id')]);
  const n = new Map<string, number>();
  for (const c of counts ?? []) n.set(c.category_id, (n.get(c.category_id) ?? 0) + 1);
  return (
    <div className="max-w-5xl">
      <AdminTitle title="Categorias" description="As receitas entram nas categorias automaticamente pelas regras (ocasiões, proteína, custo, tempo, ingredientes). Aqui você edita nomes, descrições e ordem." />
      <div className="space-y-4">
        {data?.map((c) => (
          <div key={c.id} className="rounded-2xl border border-line bg-paper p-5">
            <p className="mb-3 text-xs text-muted">{n.get(c.id) ?? 0} receitas</p>
            <AdminForm action={saveCategory} className="grid items-end gap-3 md:grid-cols-6"><Fields c={c} /></AdminForm>
          </div>
        ))}
        <div className="rounded-2xl border border-dashed border-line bg-paper p-5">
          <p className="mb-3 font-semibold text-forest-950">Nova categoria</p>
          <AdminForm action={saveCategory} className="grid items-end gap-3 md:grid-cols-6" submit="Criar"><Fields /></AdminForm>
        </div>
      </div>
    </div>
  );
}
