import { Stars } from '@/components/recipe/RatingForm';
import { getCatalogMaps } from '@/lib/catalog';
import { createClient } from '@/lib/supabase/server';
import { AdminTitle, Table } from '../ui';
import { DeleteRating } from './DeleteRating';

export const metadata = { title: 'Avaliações' };

export default async function Page() {
  const db = await createClient();
  const [{ data }, { byId }] = await Promise.all([db.from('ratings').select('user_id, recipe_id, stars, comment, created_at').order('created_at', { ascending: false }).limit(300), getCatalogMaps()]);
  return (
    <div>
      <AdminTitle title="Avaliações" description="Avaliações reais de assinantes que marcaram a receita como preparada. Remova apenas conteúdo ofensivo ou fora de contexto." />
      {data?.length ? (
        <Table head={['Receita', 'Nota', 'Comentário', 'Data', '']}>
          {data.map((r) => (
            <tr key={`${r.user_id}-${r.recipe_id}`}>
              <td>{byId.get(r.recipe_id)?.title ?? r.recipe_id}</td>
              <td><Stars value={r.stars} /></td>
              <td className="max-w-md">{r.comment ?? '—'}</td>
              <td>{new Date(r.created_at).toLocaleDateString('pt-BR')}</td>
              <td><DeleteRating userId={r.user_id} recipeId={r.recipe_id} /></td>
            </tr>
          ))}
        </Table>
      ) : (
        <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">Nenhuma avaliação ainda.</p>
      )}
    </div>
  );
}
