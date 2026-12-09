'use client';

import { useEffect, useState } from 'react';
import { statusAgora, type Status } from '@/lib/horarios';

/** Selo "Aberto agora / Fechado agora", calculado no horário de Brasília. */
export function StatusAberto({ escuro = false }: { escuro?: boolean }) {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    const atualizar = () => setStatus(statusAgora());
    atualizar();
    const t = setInterval(atualizar, 60_000);
    return () => clearInterval(t);
  }, []);

  if (!status) return <span className="inline-block h-8" aria-hidden="true" />;

  const cores = status.aberto ? 'bg-zap-100 text-zap-700' : escuro ? 'bg-white/10 text-creme' : 'bg-massa text-cafe-800';

  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold ${cores}`}>
      <span className={`size-2.5 rounded-full ${status.aberto ? 'animate-pulso bg-zap-600' : 'bg-current opacity-60'}`} aria-hidden="true" />
      {status.texto}
    </span>
  );
}
