import type { Metadata } from 'next';
import Link from 'next/link';
import { ResetRequestForm } from '../AuthForms';

export const metadata: Metadata = { title: 'Recuperar senha', robots: { index: false } };

export default function Page() {
  return (
    <div className="animate-fade-up">
      <h1 className="text-4xl text-forest-950">Recuperar senha</h1>
      <p className="mb-8 mt-2 text-muted">Informe o e-mail da sua conta e enviaremos um link para criar uma nova senha.</p>
      <ResetRequestForm />
      <p className="mt-6 text-center text-sm text-muted"><Link href="/entrar" className="font-semibold text-forest-700 hover:underline">Voltar para o login</Link></p>
    </div>
  );
}
