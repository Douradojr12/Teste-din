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
          className="btn-ketchup pointer-events-auto w-full max-w-md animate-pop justify-between px-5 text-base shadow-alta"
        >
          <span className="flex items-center gap-2.5">
            <span className="relative">
              <ShoppingBag className="size-6" aria-hidden="true" />
              <span className="absolute -top-1.5 -right-2 grid min-w-5 place-items-center rounded-full bg-mostarda-400 px-1 text-xs font-extrabold text-cafe-900">
                {totalItens}
              </span>
            </span>
            Revisar pedido
            <span className="sr-only">({totalItens} {totalItens === 1 ? 'item' : 'itens'})</span>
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
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid size-14 animate-pop place-items-center rounded-full bg-zap-600 text-white shadow-alta transition hover:-translate-y-0.5 hover:bg-zap-700 active:scale-95"
      aria-label="Pedir pelo WhatsApp (abre em nova aba)"
    >
      <IconeWhatsApp className="size-7" />
    </a>
  );
}
