'use client';

import { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { usePedido } from './PedidoContext';
import { formatarPreco, linkWhatsApp } from '@/lib/contato';
import { IconeWhatsApp } from '@/components/Icones';

/**
 * Canto inferior da tela:
 * - com itens no pedido → barra "Revisar pedido";
 * - sem itens → botão redondo do WhatsApp.
 */
export function AcoesFlutuantes() {
  const { totalItens, subtotal, abrirRevisao } = usePedido();
  // O botão do WhatsApp só aparece depois da abertura (que já tem o botão grande).
  const [passouAbertura, setPassouAbertura] = useState(false);
  useEffect(() => {
    const aoRolar = () => setPassouAbertura(window.scrollY > window.innerHeight * 0.85);
    aoRolar();
    window.addEventListener('scroll', aoRolar, { passive: true });
    return () => window.removeEventListener('scroll', aoRolar);
  }, []);

  if (totalItens > 0) {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={abrirRevisao}
          className="btn-ketchup pointer-events-auto w-full max-w-md min-w-0 animate-entrar justify-between px-5 text-base"
        >
          <span className="flex items-center gap-2.5">
            <ShoppingBag className="size-5" aria-hidden="true" />
            Ver pedido ({totalItens})
            <span className="sr-only">{totalItens === 1 ? 'item' : 'itens'}</span>
          </span>
          {subtotal !== null && <span className="tabular-nums">{formatarPreco(subtotal)}</span>}
        </button>
      </div>
    );
  }

  if (!passouAbertura) return null;

  return (
    <a
      href={linkWhatsApp()}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid size-14 animate-entrar place-items-center rounded-full bg-zap-600 text-white ring-2 ring-white transition-colors hover:bg-zap-700"
      aria-label="Pedir pelo WhatsApp (abre em nova aba)"
    >
      <IconeWhatsApp className="size-7" />
    </a>
  );
}
