'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireViewer } from '@/lib/auth';
import { env, integrations } from '@/lib/env';
import { createServiceClient } from '@/lib/supabase/server';
import { cancelPreapproval, createPreapproval, MercadoPagoError } from './mercadopago';
import { syncPreapproval } from './sync';

export interface CheckoutState {
  error?: string;
}

/**
 * Cria a assinatura no Mercado Pago e manda o usuário para o checkout hospedado.
 * O acesso NÃO é liberado aqui: a linha fica "pending" até o webhook/consulta à API confirmar.
 */
export async function startCheckout(_: CheckoutState, form: FormData): Promise<CheckoutState> {
  const viewer = await requireViewer('/assinar');
  if (viewer.isSubscriber && viewer.role !== 'admin') redirect('/conta');
  if (!integrations.payments) {
    return { error: 'Os pagamentos ainda não foram configurados neste ambiente. O administrador precisa definir as credenciais do Mercado Pago.' };
  }
  const planId = String(form.get('plan') ?? '');
  const db = createServiceClient();
  const { data: plan } = await db.from('plans').select('id, name, price_cents, interval_months, active').eq('id', planId).maybeSingle();
  if (!plan?.active) return { error: 'Plano indisponível. Escolha outro plano.' };

  // Reaproveita um checkout pendente recente do mesmo plano, para não criar cobranças duplicadas
  const { data: existing } = await db
    .from('subscriptions')
    .select('id, checkout_url, created_at')
    .eq('user_id', viewer.id)
    .eq('plan_id', plan.id)
    .eq('status', 'pending')
    .gte('created_at', new Date(Date.now() - 24 * 3600 * 1000).toISOString())
    .not('checkout_url', 'is', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (existing?.checkout_url) redirect(existing.checkout_url);

  const { data: sub, error } = await db.from('subscriptions').insert({ user_id: viewer.id, plan_id: plan.id, status: 'pending' }).select('id').single();
  if (error || !sub) return { error: 'Não foi possível iniciar a assinatura. Tente novamente.' };

  let initPoint: string | undefined;
  try {
    const pre = await createPreapproval({
      reason: `Garfo Leve — plano ${plan.name}`,
      externalReference: sub.id,
      payerEmail: viewer.email,
      amount: plan.price_cents / 100,
      intervalMonths: plan.interval_months,
      backUrl: `${env.NEXT_PUBLIC_SITE_URL}/assinar/retorno`,
    });
    initPoint = pre.init_point;
    await db.from('subscriptions').update({ provider_subscription_id: pre.id, checkout_url: pre.init_point ?? null }).eq('id', sub.id);
  } catch (e) {
    await db.from('subscriptions').update({ status: 'expired' }).eq('id', sub.id);
    console.error('[checkout]', e instanceof MercadoPagoError ? e.message : e);
    return { error: 'O Mercado Pago não aceitou a criação da assinatura agora. Tente novamente em instantes.' };
  }
  if (!initPoint) return { error: 'O Mercado Pago não devolveu o link de pagamento. Tente novamente.' };
  redirect(initPoint);
}

/** Cancela a renovação. O acesso segue até o fim do período já pago. */
export async function cancelSubscription(): Promise<{ error?: string; success?: string }> {
  const viewer = await requireViewer('/conta');
  const db = createServiceClient();
  const { data: sub } = await db
    .from('subscriptions')
    .select('id, provider_subscription_id, status')
    .eq('user_id', viewer.id)
    .in('status', ['active', 'paused'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!sub?.provider_subscription_id) return { error: 'Nenhuma assinatura ativa encontrada.' };
  if (!integrations.payments) return { error: 'Pagamentos não configurados neste ambiente.' };
  try {
    const pre = await cancelPreapproval(sub.provider_subscription_id);
    await syncPreapproval(pre);
    await db.from('subscriptions').update({ cancel_requested_at: new Date().toISOString() }).eq('id', sub.id);
  } catch (e) {
    console.error('[cancel]', e);
    return { error: 'Não foi possível cancelar agora. Tente novamente em instantes.' };
  }
  revalidatePath('/conta');
  return { success: 'Renovação cancelada. Você mantém o acesso até o fim do período pago.' };
}
