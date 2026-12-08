import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { mapStatus, verifyWebhookSignature } from '../src/lib/payments/mercadopago';

const secret = 'segredo-de-teste-123';
const sign = (dataId: string, requestId: string, ts: number) =>
  `ts=${ts},v1=${createHmac('sha256', secret).update(`id:${dataId};request-id:${requestId};ts:${ts};`).digest('hex')}`;

describe('assinatura do webhook do Mercado Pago', () => {
  const now = 1_800_000_000_000;
  const ts = Math.floor(now / 1000);

  it('aceita assinatura válida', () => {
    expect(verifyWebhookSignature({ signature: sign('123', 'req-1', ts), requestId: 'req-1', dataId: '123', secret, now })).toBe(true);
  });

  it('rejeita assinatura forjada, segredo errado ou dados trocados', () => {
    const sig = sign('123', 'req-1', ts);
    expect(verifyWebhookSignature({ signature: 'ts=1,v1=deadbeef', requestId: 'req-1', dataId: '123', secret, now })).toBe(false);
    expect(verifyWebhookSignature({ signature: sig, requestId: 'req-1', dataId: '123', secret: 'outro-segredo', now })).toBe(false);
    expect(verifyWebhookSignature({ signature: sig, requestId: 'req-1', dataId: '999', secret, now })).toBe(false);
    expect(verifyWebhookSignature({ signature: sig, requestId: 'req-2', dataId: '123', secret, now })).toBe(false);
    expect(verifyWebhookSignature({ signature: null, requestId: 'req-1', dataId: '123', secret, now })).toBe(false);
  });

  it('rejeita notificação antiga (reenvio)', () => {
    const old = ts - 3 * 24 * 3600;
    expect(verifyWebhookSignature({ signature: sign('123', 'req-1', old), requestId: 'req-1', dataId: '123', secret, now })).toBe(false);
  });

  it('id alfanumérico é comparado em minúsculas', () => {
    expect(verifyWebhookSignature({ signature: sign('abc123', 'r', ts), requestId: 'r', dataId: 'ABC123', secret, now })).toBe(true);
  });
});

describe('mapStatus', () => {
  it('só "authorized" vira assinatura ativa', () => {
    expect(mapStatus('authorized')).toBe('active');
    expect(mapStatus('pending')).toBe('pending');
    expect(mapStatus('paused')).toBe('paused');
    expect(mapStatus('cancelled')).toBe('cancelled');
    expect(mapStatus('qualquer-coisa')).toBe('pending');
  });
});
