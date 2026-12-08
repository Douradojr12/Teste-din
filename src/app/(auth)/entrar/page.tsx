import type { Metadata } from 'next';
import Link from 'next/link';
import { SignInForm } from '../AuthForms';

export const metadata: Metadata = { title: 'Entrar', robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; erro?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="animate-fade-up">
      <h1 className="text-4xl text-forest-950">Que bom te ver de novo</h1>
      <p className="mb-8 mt-2 text-muted">Entre para ver as receitas feitas para você.</p>
      <SignInForm next={sp.next} notice={sp.erro === 'link' ? 'O link é inválido ou expirou. Entre com sua senha ou peça um novo link.' : undefined} />
      <p className="mt-6 text-center text-sm text-muted">
        Ainda não tem conta? <Link href="/cadastro" className="font-semibold text-forest-700 hover:underline">Criar conta</Link>
      </p>
    </div>
  );
}
