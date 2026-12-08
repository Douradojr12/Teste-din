import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient as createJsClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { env } from '../env';
import type { Database } from './database.types';

/** Cliente com a sessão do usuário (respeita RLS). Use em Server Components, Actions e Route Handlers. */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
        } catch {
          // Chamado de um Server Component: o proxy renova a sessão, então pode ser ignorado.
        }
      },
    },
  });
}

/** Cliente anônimo sem cookies: só dados públicos. Pode ser usado dentro de unstable_cache. */
export function createPublicClient() {
  return createJsClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Cliente com service role: IGNORA RLS. Use somente no servidor, em fluxos confiáveis
 * (webhooks de pagamento, tarefas administrativas já autorizadas).
 */
export function createServiceClient() {
  return createJsClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
