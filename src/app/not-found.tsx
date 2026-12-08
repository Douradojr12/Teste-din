import Link from 'next/link';
import { buttonClass } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <Logo />
        <p className="mt-10 font-display text-7xl text-forest-900">404</p>
        <h1 className="mt-2 text-2xl text-forest-950">Essa página saiu do cardápio</h1>
        <p className="mt-2 text-muted">O endereço pode ter mudado ou não existe.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className={buttonClass('primary')}>Página inicial</Link>
          <Link href="/receitas" className={buttonClass('outline')}>Ver receitas</Link>
        </div>
      </div>
    </main>
  );
}
