'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { cardapio, type ItemCardapio } from '@/content/cardapio';

export type LinhaPedido = { item: ItemCardapio; categoria: string; quantidade: number };

type Ctx = {
  linhas: LinhaPedido[];
  quantidadeDe: (id: string) => number;
  alterar: (id: string, delta: number) => void;
  remover: (id: string) => void;
  limpar: () => void;
  totalItens: number;
  /** Soma dos itens com preço informado. `null` se algum item não tiver preço. */
  subtotal: number | null;
  revisaoAberta: boolean;
  abrirRevisao: () => void;
  fecharRevisao: () => void;
};

const PedidoCtx = createContext<Ctx | null>(null);

const indice = new Map(
  cardapio.flatMap((c) => c.itens.map((item) => [item.id, { item, categoria: c.nome }] as const)),
);

/**
 * Guarda o pedido só na memória da página: nada é salvo no navegador nem enviado
 * a um servidor. Ao fechar a página, o pedido some.
 */
export function PedidoProvider({ children }: { children: React.ReactNode }) {
  const [qtd, setQtd] = useState<Record<string, number>>({});
  const [revisaoAberta, setRevisaoAberta] = useState(false);

  const alterar = useCallback((id: string, delta: number) => {
    setQtd((q) => {
      const novo = Math.max(0, Math.min(99, (q[id] ?? 0) + delta));
      const resto = { ...q };
      if (novo === 0) delete resto[id];
      else resto[id] = novo; // mantém a ordem em que os itens foram adicionados
      return resto;
    });
  }, []);

  const remover = useCallback((id: string) => {
    setQtd((q) => {
      const resto = { ...q };
      delete resto[id];
      return resto;
    });
  }, []);

  const valor = useMemo<Ctx>(() => {
    const linhas: LinhaPedido[] = Object.entries(qtd)
      .filter(([id]) => indice.has(id))
      .map(([id, quantidade]) => ({ ...indice.get(id)!, quantidade }));
    const totalItens = linhas.reduce((s, l) => s + l.quantidade, 0);
    const todosComPreco = linhas.every((l) => typeof l.item.preco === 'number');
    const subtotal = todosComPreco ? linhas.reduce((s, l) => s + (l.item.preco as number) * l.quantidade, 0) : null;
    return {
      linhas,
      quantidadeDe: (id) => qtd[id] ?? 0,
      alterar,
      remover,
      limpar: () => setQtd({}),
      totalItens,
      subtotal,
      revisaoAberta,
      abrirRevisao: () => setRevisaoAberta(true),
      fecharRevisao: () => setRevisaoAberta(false),
    };
  }, [qtd, alterar, remover, revisaoAberta]);

  return <PedidoCtx.Provider value={valor}>{children}</PedidoCtx.Provider>;
}

export function usePedido() {
  const ctx = useContext(PedidoCtx);
  if (!ctx) throw new Error('usePedido precisa estar dentro de <PedidoProvider>');
  return ctx;
}
