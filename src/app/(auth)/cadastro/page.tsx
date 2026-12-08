import type { Metadata } from 'next';
import Link from 'next/link';
import { SignUpForm } from '../AuthForms';

export const metadata: Metadata = { title: 'Criar conta' };

export default function Page() {
  return (
    <div className="animate-fade-up">
      <h1 className="text-4xl text-forest-950">Crie sua conta</h1>
      <p className="mb-8 mt-2 text-muted">Depois você escolhe o plano e conta o que gosta de comer.</p>
      <SignUpForm />
      <p className="mt-6 text-center text-sm text-muted">
        Já tem conta? <Link href="/entrar" className="font-semibold text-forest-700 hover:underline">Entrar</Link>
      </p>
    </div>
  );
}
