import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

/** LGPD: portabilidade — exporta todos os dados pessoais do usuário em JSON. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'não autenticado' }, { status: 401 });
  const db = await createClient();
  const tables = ['profiles', 'user_preferences', 'favorites', 'recipe_views', 'cook_history', 'ratings', 'meal_plans', 'subscriptions', 'payments'] as const;
  const out: Record<string, unknown> = { exported_at: new Date().toISOString(), account: { id: user.id, email: user.email, created_at: user.created_at } };
  for (const t of tables) {
    const col = t === 'profiles' ? 'id' : 'user_id';
    // tabelas fixas (lista acima); a tipagem genérica do cliente não cobre o laço
    const { data } = await (db.from(t) as unknown as { select: (c: string) => { eq: (k: string, v: string) => Promise<{ data: unknown[] | null }> } }).select('*').eq(col, user.id);
    out[t] = data ?? [];
  }
  const { data: plans } = await db.from('meal_plans').select('id').eq('user_id', user.id);
  if (plans?.length) {
    const { data } = await db.from('meal_plan_items').select('*').in('plan_id', plans.map((p) => p.id));
    out.meal_plan_items = data ?? [];
  }
  return new NextResponse(JSON.stringify(out, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="garfo-leve-meus-dados.json"`,
      'Cache-Control': 'no-store',
    },
  });
}
