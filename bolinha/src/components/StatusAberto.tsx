'use client';

import { useEffect, useState } from 'react';
import { statusAgora, type Status } from '@/lib/horarios';

/** Frase simples dizendo se está aberto agora (horário de Brasília). */
export function StatusAberto() {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    const atualizar = () => setStatus(statusAgora());
    atualizar();
    const t = setInterval(atualizar, 60_000);
    return () => clearInterval(t);
  }, []);

  return <p className="mt-4 min-h-6 text-creme/80">{status?.texto}</p>;
}
