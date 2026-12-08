import { History } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { RecipeCover } from '@/components/recipe/RecipeCover';
import { buttonClass } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { getMemberContext } from '@/lib/member';

export const metadata: Metadata = { title: 'Histórico', robots: { index: false } };

const fmt = (d: string) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });

export default async function Page() {
  const { viewer, db, byId } = await getMemberContext('/historico');
  const [cooked, viewed] = await Promise.all([
    db.from('cook_history').select('id, recipe_id, servings, cooked_at').eq('user_id', viewer.id).order('cooked_at', { ascending: false }).limit(50),
    db.from('recipe_views').select('id, recipe_id, viewed_at').eq('user_id', viewer.id).order('viewed_at', { ascending: false }).limit(50),
  ]);
  const Item = ({ id, date, extra }: { id: string; date: string; extra?: string }) => {
    const r = byId.get(id);
    if (!r) return null;
    return (
      <li>
        <Link href={`/receitas/${r.slug}`} className="flex items-center gap-4 rounded-2xl p-2 transition hover:bg-paper">
          <RecipeCover slug={r.slug} title={r.title} tone={r.cover_tone} imageUrl={r.image_url} className="size-16 shrink-0 rounded-xl" sizes="64px" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold text-forest-950">{r.title}</span>
            <span className="text-sm text-muted">{fmt(date)}{extra ? ` · ${extra}` : ''}</span>
          </span>
        </Link>
      </li>
    );
  };
  return (
    <div className="container-page py-10">
      <h1 className="text-4xl text-forest-950">Histórico</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="text-2xl text-forest-950">Receitas que você preparou</h2>
          {cooked.data?.length ? (
            <ul className="mt-4 space-y-1">{cooked.data.map((c) => <Item key={c.id} id={c.recipe_id} date={c.cooked_at} extra={`${c.servings} ${c.servings === 1 ? 'porção' : 'porções'}`} />)}</ul>
          ) : (
            <EmptyState className="mt-4" icon={<History />} title="Nada preparado ainda" description="Use “Já preparei” ou termine o Modo cozinha para registrar." />
          )}
        </section>
        <section>
          <h2 className="text-2xl text-forest-950">Vistas recentemente</h2>
          {viewed.data?.length ? (
            <ul className="mt-4 space-y-1">{viewed.data.map((v) => <Item key={v.id} id={v.recipe_id} date={v.viewed_at} />)}</ul>
          ) : (
            <EmptyState className="mt-4" icon={<History />} title="Nenhuma receita vista" description="As receitas que você abrir aparecem aqui." action={<Link href="/receitas" className={buttonClass('primary')}>Explorar receitas</Link>} />
          )}
        </section>
      </div>
    </div>
  );
}
