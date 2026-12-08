import { NextResponse, type NextRequest } from 'next/server';
import { env } from '@/lib/env';
import { verifyWebhookSignature } from '@/lib/payments/mercadopago';
import { syncAuthorizedPayment, syncPreapprovalById } from '@/lib/payments/sync';
import { createServiceClient } from '@/lib/supabase/server';

/**
 * Webhook do Mercado Pago.
 * - Valida a assinatura HMAC (x-signature) com MERCADOPAGO_WEBHOOK_SECRET.
 * - Garante idempotência pela tabela webhook_events.
 * - Nunca confia no corpo da notificação: consulta a API do Mercado Pago antes de alterar dados.
 */
export async function POST(req: NextRequest) {
  if (!env.MERCADOPAGO_WEBHOOK_SECRET || !env.MERCADOPAGO_ACCESS_TOKEN) {
    return NextResponse.json({ error: 'Pagamentos não configurados' }, { status: 503 });
  }

  const url = req.nextUrl;
  let body: { type?: string; action?: string; data?: { id?: string | number } } = {};
  try {
    body = await req.json();
  } catch {
    // Algumas notificações chegam só com parâmetros na URL
  }
  const topic = url.searchParams.get('type') ?? url.searchParams.get('topic') ?? body.type ?? '';
  const dataId = url.searchParams.get('data.id') ?? (body.data?.id != null ? String(body.data.id) : null) ?? url.searchParams.get('id');
  const requestId = req.headers.get('x-request-id');

  const valid = verifyWebhookSignature({
    signature: req.headers.get('x-signature'),
    requestId,
    dataId,
    secret: env.MERCADOPAGO_WEBHOOK_SECRET,
  });
  if (!valid || !dataId) {
    return NextResponse.json({ error: 'Assinatura inválida' }, { status: 401 });
  }

  const db = createServiceClient();
  const eventKey = `${topic}:${dataId}:${requestId ?? body.action ?? ''}`;
  const { data: inserted, error: insertError } = await db
    .from('webhook_events')
    .upsert({ provider: 'mercadopago', event_key: eventKey, topic, resource_id: dataId, payload: body as never }, { onConflict: 'provider,event_key', ignoreDuplicates: true })
    .select('id');
  if (insertError) return NextResponse.json({ error: 'Falha ao registrar evento' }, { status: 500 });
  if (!inserted?.length) return NextResponse.json({ ok: true, duplicate: true });
  const eventId = inserted[0].id;

  try {
    if (topic === 'subscription_preapproval' || topic === 'preapproval') {
      await syncPreapprovalById(dataId);
    } else if (topic === 'subscription_authorized_payment' || topic === 'authorized_payment') {
      await syncAuthorizedPayment(dataId);
    }
    // Outros tópicos (ex.: payment avulso) são registrados e ignorados.
    await db.from('webhook_events').update({ processed_at: new Date().toISOString() }).eq('id', eventId);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    // Remove a marcação de idempotência para que a nova tentativa do Mercado Pago seja processada
    await db.from('webhook_events').update({ error: message, event_key: `${eventKey}:falhou:${eventId}` }).eq('id', eventId);
    console.error('[webhook mercadopago]', message);
    return NextResponse.json({ error: 'Falha ao processar' }, { status: 500 });
  }
}
