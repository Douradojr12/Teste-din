import 'server-only';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { env } from '../env';

/**
 * Integração com Assinaturas do Mercado Pago (API /preapproval).
 * Documentação: https://www.mercadopago.com.br/developers/pt/docs/subscriptions
 *
 * Fluxo:
 * 1. createPreapproval → devolve init_point (checkout hospedado no Mercado Pago).
 *    Nenhum dado de cartão passa pelo nosso servidor.
 * 2. O Mercado Pago chama /api/webhooks/mercadopago (assinatura HMAC validada).
 * 3. O webhook consulta a API do Mercado Pago (fonte da verdade) e só então atualiza o status.
 */

export type ProviderStatus = 'pending' | 'authorized' | 'paused' | 'cancelled';

export interface Preapproval {
  id: string;
  status: ProviderStatus;
  init_point?: string;
  external_reference?: string;
  payer_email?: string;
  next_payment_date?: string;
  date_created?: string;
  auto_recurring?: { frequency: number; frequency_type: string; transaction_amount: number; currency_id: string };
}

export interface AuthorizedPayment {
  id: number | string;
  preapproval_id: string;
  status: string; // scheduled, processed, recycling, cancelled
  transaction_amount: number;
  date_created?: string;
  last_modified?: string;
  payment?: { id: number | string; status: string; status_detail?: string };
}

export class MercadoPagoError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
  }
}

function token(): string {
  if (!env.MERCADOPAGO_ACCESS_TOKEN) throw new MercadoPagoError('Pagamentos não configurados: defina MERCADOPAGO_ACCESS_TOKEN.');
  return env.MERCADOPAGO_ACCESS_TOKEN;
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${env.MERCADOPAGO_API_BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token()}`,
      'Content-Type': 'application/json',
      ...(method === 'POST' ? { 'X-Idempotency-Key': randomUUID() } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
  const text = await res.text();
  if (!res.ok) throw new MercadoPagoError(`Mercado Pago ${method} ${path} → ${res.status}: ${text.slice(0, 300)}`, res.status);
  return JSON.parse(text) as T;
}

export function createPreapproval(input: {
  reason: string;
  externalReference: string;
  payerEmail: string;
  amount: number;
  intervalMonths: number;
  backUrl: string;
}) {
  return call<Preapproval>('POST', '/preapproval', {
    reason: input.reason,
    external_reference: input.externalReference,
    payer_email: input.payerEmail,
    back_url: input.backUrl,
    status: 'pending',
    auto_recurring: {
      frequency: input.intervalMonths,
      frequency_type: 'months',
      transaction_amount: input.amount,
      currency_id: 'BRL',
    },
  });
}

export const getPreapproval = (id: string) => call<Preapproval>('GET', `/preapproval/${encodeURIComponent(id)}`);
export const getAuthorizedPayment = (id: string) => call<AuthorizedPayment>('GET', `/authorized_payments/${encodeURIComponent(id)}`);
export const cancelPreapproval = (id: string) => call<Preapproval>('PUT', `/preapproval/${encodeURIComponent(id)}`, { status: 'cancelled' });

/** Converte o status do Mercado Pago para o status interno. */
export function mapStatus(s: ProviderStatus | string): 'pending' | 'active' | 'paused' | 'cancelled' {
  switch (s) {
    case 'authorized':
      return 'active';
    case 'paused':
      return 'paused';
    case 'cancelled':
      return 'cancelled';
    default:
      return 'pending';
  }
}

/**
 * Valida o cabeçalho x-signature do Mercado Pago.
 * Manifesto: `id:{data.id};request-id:{x-request-id};ts:{ts};` assinado com HMAC-SHA256.
 * https://www.mercadopago.com.br/developers/pt/docs/your-integrations/notifications/webhooks
 */
export function verifyWebhookSignature(params: {
  signature: string | null;
  requestId: string | null;
  dataId: string | null;
  secret: string;
  now?: number;
  toleranceSeconds?: number;
}): boolean {
  const { signature, requestId, dataId, secret } = params;
  if (!signature || !dataId) return false;
  const parts = Object.fromEntries(
    signature.split(',').map((p) => {
      const [k, ...v] = p.trim().split('=');
      return [k, v.join('=')];
    }),
  );
  const ts = parts.ts;
  const v1 = parts.v1;
  if (!ts || !v1) return false;

  // Proteção contra reenvio de notificações antigas (ts pode vir em segundos ou milissegundos)
  const tsNum = Number(ts);
  if (!Number.isFinite(tsNum)) return false;
  const tsSec = tsNum > 1e12 ? tsNum / 1000 : tsNum;
  const now = (params.now ?? Date.now()) / 1000;
  if (Math.abs(now - tsSec) > (params.toleranceSeconds ?? 60 * 60 * 24)) return false;

  const id = /^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId;
  let manifest = `id:${id};`;
  if (requestId) manifest += `request-id:${requestId};`;
  manifest += `ts:${ts};`;
  const expected = createHmac('sha256', secret).update(manifest).digest('hex');
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(v1, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}
