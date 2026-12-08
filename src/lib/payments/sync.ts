import 'server-only';
import { createServiceClient } from '../supabase/server';
import { getAuthorizedPayment, getPreapproval, mapStatus, type Preapproval } from './mercadopago';

/**
 * Atualiza a assinatura local com o estado real do Mercado Pago.
 * Só é chamada com dados obtidos diretamente da API do gateway (nunca do navegador).
 */
export async function syncPreapproval(pre: Preapproval) {
  const db = createServiceClient();
  // Localiza pela referência externa (id interno) ou pelo id do gateway
  let { data: sub } = await db.from('subscriptions').select('id, status, user_id').eq('provider_subscription_id', pre.id).maybeSingle();
  if (!sub && pre.external_reference) {
    ({ data: sub } = await db.from('subscriptions').select('id, status, user_id').eq('id', pre.external_reference).maybeSingle());
  }
  if (!sub) throw new Error(`Assinatura não encontrada para preapproval ${pre.id}`);

  const status = mapStatus(pre.status);
  const update: {
    provider_subscription_id: string;
    status: 'pending' | 'active' | 'paused' | 'cancelled';
    current_period_end?: string | null;
  } = { provider_subscription_id: pre.id, status };
  if (status === 'active' && pre.next_payment_date) update.current_period_end = pre.next_payment_date;

  const { error } = await db.from('subscriptions').update(update).eq('id', sub.id);
  if (error) throw new Error(error.message);

  // Uma assinatura nova ativa encerra as pendentes antigas do mesmo usuário
  if (status === 'active') {
    await db.from('subscriptions').update({ status: 'expired' }).eq('user_id', sub.user_id).eq('status', 'pending').neq('id', sub.id);
  }
  return { subscriptionId: sub.id, status };
}

export async function syncPreapprovalById(id: string) {
  return syncPreapproval(await getPreapproval(id));
}

export async function syncAuthorizedPayment(id: string) {
  const db = createServiceClient();
  const ap = await getAuthorizedPayment(id);
  const { data: sub } = await db.from('subscriptions').select('id, user_id').eq('provider_subscription_id', ap.preapproval_id).maybeSingle();
  const paymentStatus = ap.payment?.status ?? ap.status;
  const { error } = await db.from('payments').upsert(
    {
      provider: 'mercadopago',
      provider_payment_id: String(ap.payment?.id ?? ap.id),
      subscription_id: sub?.id ?? null,
      user_id: sub?.user_id ?? null,
      amount_cents: Math.round(ap.transaction_amount * 100),
      status: paymentStatus,
      paid_at: paymentStatus === 'approved' ? ap.last_modified ?? ap.date_created ?? new Date().toISOString() : null,
    },
    { onConflict: 'provider_payment_id' },
  );
  if (error) throw new Error(error.message);
  // Após um pagamento, o status e a próxima cobrança da assinatura mudam: sincroniza
  return syncPreapprovalById(ap.preapproval_id);
}
