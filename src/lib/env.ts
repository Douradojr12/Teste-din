import 'server-only';
import { z } from 'zod';

/**
 * Variáveis de ambiente do servidor. Nunca importe este arquivo em componentes client.
 * Integrações opcionais (Mercado Pago, IA) ficam `undefined` quando não configuradas e
 * a interface informa claramente que a integração não está ativa.
 */
const schema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(20),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(20),
  NEXT_PUBLIC_SITE_URL: z.string().url().default('http://localhost:3000'),

  MERCADOPAGO_ACCESS_TOKEN: z.string().min(10).optional(),
  MERCADOPAGO_WEBHOOK_SECRET: z.string().min(10).optional(),
  /** Base da API do Mercado Pago (permite apontar para um servidor de testes). */
  MERCADOPAGO_API_BASE: z.string().url().default('https://api.mercadopago.com'),

  AI_API_KEY: z.string().min(10).optional(),
  AI_MODEL: z.string().default('claude-opus-5-5'),
  AI_API_BASE: z.string().url().default('https://api.anthropic.com'),
});

const parsed = schema.safeParse({
  ...process.env,
  MERCADOPAGO_ACCESS_TOKEN: process.env.MERCADOPAGO_ACCESS_TOKEN || undefined,
  MERCADOPAGO_WEBHOOK_SECRET: process.env.MERCADOPAGO_WEBHOOK_SECRET || undefined,
  AI_API_KEY: process.env.AI_API_KEY || undefined,
});

if (!parsed.success) {
  const missing = parsed.error.issues.map((i) => i.path.join('.')).join(', ');
  throw new Error(`Variáveis de ambiente inválidas ou ausentes: ${missing}. Veja .env.example.`);
}

export const env = parsed.data;

export const integrations = {
  payments: Boolean(env.MERCADOPAGO_ACCESS_TOKEN && env.MERCADOPAGO_WEBHOOK_SECRET),
  ai: Boolean(env.AI_API_KEY),
};
