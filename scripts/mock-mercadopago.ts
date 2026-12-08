/**
 * SIMULADOR LOCAL DO MERCADO PAGO — APENAS PARA TESTES EM DESENVOLVIMENTO.
 *
 * Imita os endpoints de Assinaturas usados pela aplicação (/preapproval, /authorized_payments)
 * e envia webhooks assinados (HMAC) para o app, permitindo testar o fluxo completo sem
 * credenciais reais. NUNCA aponte produção para este servidor.
 *
 * Uso:
 *   MERCADOPAGO_WEBHOOK_SECRET=teste-local-123 APP_URL=http://localhost:3000 npx tsx scripts/mock-mercadopago.ts
 * e no .env.local do app:
 *   MERCADOPAGO_API_BASE=http://localhost:4010
 *   MERCADOPAGO_ACCESS_TOKEN=TEST-mock-token
 *   MERCADOPAGO_WEBHOOK_SECRET=teste-local-123
 */
import { createHmac, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';

const PORT = Number(process.env.MOCK_MP_PORT ?? 4010);
const SECRET = process.env.MERCADOPAGO_WEBHOOK_SECRET ?? 'teste-local-123';
const APP_URL = process.env.APP_URL ?? 'http://localhost:3000';

interface Pre { id: string; status: string; reason: string; external_reference: string; payer_email: string; back_url: string; init_point: string; next_payment_date?: string; date_created: string; auto_recurring: { frequency: number; frequency_type: string; transaction_amount: number; currency_id: string } }
const pres = new Map<string, Pre>();
const payments = new Map<string, { id: string; preapproval_id: string; status: string; transaction_amount: number; date_created: string; last_modified: string; payment: { id: string; status: string } }>();

async function webhook(type: string, id: string) {
  const ts = String(Math.floor(Date.now() / 1000));
  const requestId = randomUUID();
  const v1 = createHmac('sha256', SECRET).update(`id:${id};request-id:${requestId};ts:${ts};`).digest('hex');
  const res = await fetch(`${APP_URL}/api/webhooks/mercadopago?type=${type}&data.id=${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-signature': `ts=${ts},v1=${v1}`, 'x-request-id': requestId },
    body: JSON.stringify({ type, action: 'updated', data: { id } }),
  });
  console.log(`[mock-mp] webhook ${type} ${id} → ${res.status} ${await res.text()}`);
}

function addMonths(d: Date, m: number) {
  const x = new Date(d);
  x.setMonth(x.getMonth() + m);
  return x;
}

const json = (res: import('node:http').ServerResponse, status: number, body: unknown) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
};

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  let raw = '';
  for await (const c of req) raw += c;
  const body = raw ? JSON.parse(raw) : {};
  const auth = req.headers.authorization ?? '';
  const api = !url.pathname.startsWith('/checkout');
  if (api && !auth.startsWith('Bearer ')) return json(res, 401, { message: 'unauthorized' });

  if (req.method === 'POST' && url.pathname === '/preapproval') {
    const id = `mock${randomUUID().replace(/-/g, '').slice(0, 20)}`;
    const p: Pre = { id, status: 'pending', reason: body.reason, external_reference: body.external_reference, payer_email: body.payer_email, back_url: body.back_url, init_point: `http://localhost:${PORT}/checkout/${id}`, date_created: new Date().toISOString(), auto_recurring: body.auto_recurring };
    pres.set(id, p);
    return json(res, 201, p);
  }
  const m = url.pathname.match(/^\/preapproval\/([^/]+)$/);
  if (m) {
    const p = pres.get(m[1]);
    if (!p) return json(res, 404, { message: 'not found' });
    if (req.method === 'PUT') {
      if (body.status) p.status = body.status;
      setTimeout(() => webhook('subscription_preapproval', p.id), 200);
    }
    return json(res, 200, p);
  }
  const ap = url.pathname.match(/^\/authorized_payments\/([^/]+)$/);
  if (ap) {
    const p = payments.get(ap[1]);
    return p ? json(res, 200, p) : json(res, 404, { message: 'not found' });
  }

  // Checkout simulado
  const co = url.pathname.match(/^\/checkout\/([^/]+)(\/(aprovar|recusar))?$/);
  if (co) {
    const p = pres.get(co[1]);
    if (!p) return json(res, 404, { message: 'not found' });
    if (co[3] === 'aprovar') {
      p.status = 'authorized';
      p.next_payment_date = addMonths(new Date(), p.auto_recurring.frequency).toISOString();
      const pid = String(Date.now());
      payments.set(pid, { id: pid, preapproval_id: p.id, status: 'processed', transaction_amount: p.auto_recurring.transaction_amount, date_created: new Date().toISOString(), last_modified: new Date().toISOString(), payment: { id: `pay${pid}`, status: 'approved' } });
      await webhook('subscription_authorized_payment', pid);
      await webhook('subscription_preapproval', p.id);
    }
    if (co[3]) {
      res.writeHead(302, { Location: `${p.back_url}?preapproval_id=${p.id}` });
      return res.end();
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`<!doctype html><html lang="pt-BR"><body style="font-family:sans-serif;max-width:480px;margin:60px auto">
      <p style="background:#fde68a;padding:8px 12px;border-radius:8px"><b>SIMULADOR DE TESTES</b> — não é o Mercado Pago real. Nenhuma cobrança acontece.</p>
      <h1>${p.reason}</h1><p>R$ ${p.auto_recurring.transaction_amount.toFixed(2)} a cada ${p.auto_recurring.frequency} mês(es)</p>
      <p><a id="aprovar" href="/checkout/${p.id}/aprovar">Aprovar pagamento (teste)</a> · <a id="recusar" href="/checkout/${p.id}/recusar">Voltar sem pagar</a></p></body></html>`);
  }
  json(res, 404, { message: 'not found' });
}).listen(PORT, () => console.log(`[mock-mp] simulador de testes em http://localhost:${PORT} (webhooks → ${APP_URL})`));
