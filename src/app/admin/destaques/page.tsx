import { Input, Label } from '@/components/ui/Field';
import { saveHomeContent } from '@/lib/actions/admin';
import { getCatalog, getHomeContent } from '@/lib/catalog';
import { AdminForm } from '../AdminForm';
import { AdminTitle } from '../ui';

export const metadata = { title: 'Destaques' };

export default async function Page() {
  const [{ recipes }, home] = await Promise.all([getCatalog(), getHomeContent()]);
  return (
    <div className="max-w-4xl">
      <AdminTitle title="Destaques da página inicial" description="Escolha até 12 receitas para a seção “Algumas receitas do cardápio”." />
      <AdminForm action={saveHomeContent}>
        <div className="grid gap-2 rounded-2xl border border-line bg-paper p-5 sm:grid-cols-2">
          {recipes.map((r) => (
            <label key={r.id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" value={r.slug} defaultChecked={home.featuredSlugs.includes(r.slug)} className="accent-forest-800" />{r.title}</label>
          ))}
        </div>
        <div><Label hint="opcional">Aviso no topo do painel</Label><Input name="announcement" defaultValue={home.announcement ?? ''} maxLength={200} /></div>
      </AdminForm>
    </div>
  );
}
