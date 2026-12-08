import type { Metadata } from 'next';
import Link from 'next/link';
import { getSessionUser } from '@/lib/auth';
import { NewPasswordForm } from '../AuthForms';

export const metadata: Metadata = { title: 'Nova senha', robots: { index: false } };

export default async function Page() {
  const user = await getSessionUser();
  return (
    <div className="animate-fade-up">
      <h1 className="text-4xl text-forest-950">Crie uma nova senha</h1>
      {user ? (
        <>
          <p className="mb-8 mt-2 text-muted">Conta: {user.email}</p>
          <NewPasswordForm />
        </>
      ) : (
        <p className="mt-4 text-muted">
          O link de recuperação é inválido ou expirou. <Link href="/recuperar-senha" className="font-semibold text-forest-700 hover:underline">Peça um novo link</Link>.
        </p>
      )}
    </div>
  );
}
