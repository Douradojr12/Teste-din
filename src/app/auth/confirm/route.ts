import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/** Confirma links de e-mail (cadastro, recuperação de senha) usando token_hash. */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const tokenHash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type') as EmailOtpType | null;
  const code = url.searchParams.get('code');
  const nextParam = url.searchParams.get('next') ?? '/painel';
  const next = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/painel';

  const db = await createClient();
  let ok = false;
  if (tokenHash && type) ok = !(await db.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  else if (code) ok = !(await db.auth.exchangeCodeForSession(code)).error;

  const dest = url.clone();
  dest.search = '';
  if (ok) {
    dest.pathname = next;
  } else {
    dest.pathname = '/entrar';
    dest.searchParams.set('erro', 'link');
  }
  return NextResponse.redirect(dest);
}
