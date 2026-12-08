'use client';
import { buttonClass } from '@/components/ui/Button';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-[60vh] place-items-center px-6 text-center">
      <div>
        <h1 className="text-3xl text-forest-950">Algo deu errado</h1>
        <p className="mt-2 text-muted">Não conseguimos carregar esta página agora. Tente novamente.</p>
        <button onClick={reset} className={buttonClass('primary', 'md', 'mt-6')}>Tentar de novo</button>
      </div>
    </main>
  );
}
