import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Field';
import { createClient, createServiceClient } from '@/lib/supabase/server';
import { AdminTitle, Table } from '../ui';
import { RoleButton } from './RoleButton';

export const metadata = { title: 'Usuários' };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const db = await createClient();
  const [{ data: profiles }, { data: subs }, auth] = await Promise.all([
    db.from('profiles').select('id, full_name, role, onboarding_completed, marketing_opt_in, created_at').order('created_at', { ascending: false }).limit(500),
    db.from('subscriptions').select('user_id, status, plan_id, created_at').order('created_at', { ascending: false }),
    createServiceClient().auth.admin.listUsers({ page: 1, perPage: 1000 }),
  ]);
  const emails = new Map((auth.data?.users ?? []).map((u) => [u.id, u.email ?? '']));
  const lastSub = new Map<string, { status: string; plan_id: string }>();
  for (const s of subs ?? []) if (!lastSub.has(s.user_id)) lastSub.set(s.user_id, s);
  const list = (profiles ?? []).filter((p) => !q || `${p.full_name} ${emails.get(p.id)}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <AdminTitle title="Usuários" description={`${profiles?.length ?? 0} contas.`} />
      <form className="mb-4 max-w-sm"><Input name="q" defaultValue={q} placeholder="Buscar por nome ou e-mail" /></form>
      <Table head={['Nome', 'E-mail', 'Assinatura', 'Onboarding', 'Cadastro', 'Papel']}>
        {list.map((p) => {
          const s = lastSub.get(p.id);
          return (
            <tr key={p.id}>
              <td className="font-medium">{p.full_name || '—'}</td>
              <td>{emails.get(p.id)}</td>
              <td>{s ? <Badge tone={s.status === 'active' ? 'lime' : s.status === 'pending' ? 'honey' : 'neutral'}>{s.plan_id} · {s.status}</Badge> : '—'}</td>
              <td>{p.onboarding_completed ? 'Sim' : 'Não'}</td>
              <td>{new Date(p.created_at).toLocaleDateString('pt-BR')}</td>
              <td className="flex items-center gap-2">{p.role === 'admin' && <Badge tone="dark">admin</Badge>}<RoleButton userId={p.id} role={p.role} /></td>
            </tr>
          );
        })}
      </Table>
    </div>
  );
}
