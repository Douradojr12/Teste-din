'use client';

import { Check, Minus, Plus } from 'lucide-react';
import { cardapio } from '@/content/cardapio';
import { formatarPreco } from '@/lib/contato';
import { usePedido } from './PedidoContext';

/** Lista os itens de uma categoria com os botões para montar o pedido. */
export function ItensCategoria({ categoriaId }: { categoriaId: string }) {
  const { quantidadeDe, alterar } = usePedido();
  const categoria = cardapio.find((c) => c.id === categoriaId);
  if (!categoria) return null;

  return (
    <ul className="mt-6 grid gap-4 md:grid-cols-2">
      {categoria.itens.map((item) => {
        const qtd = quantidadeDe(item.id);
        const disponivel = item.disponivel !== false;
        return (
          <li
            key={item.id}
            className={`flex gap-4 rounded-3xl border-2 bg-creme p-5 transition duration-300 ${
              qtd > 0 ? 'border-ketchup-600 shadow-suave' : 'border-transparent hover:-translate-y-0.5 hover:shadow-suave'
            }`}
          >
            <div className="min-w-0 flex-1">
              <h4 className="font-display text-xl font-semibold">{item.nome}</h4>
              {item.descricao && <p className="mt-1 text-sm leading-relaxed text-cafe-700">{item.descricao}</p>}
              <p className="mt-2 font-bold text-ketchup-700">
                {typeof item.preco === 'number' ? formatarPreco(item.preco) : 'Consulte o preço'}
              </p>
              {!disponivel && <p className="mt-1 text-sm font-semibold text-cafe-600">Indisponível no momento</p>}
            </div>
            <div className="flex shrink-0 items-end">
              {qtd === 0 ? (
                <button
                  type="button"
                  disabled={!disponivel}
                  onClick={() => alterar(item.id, 1)}
                  className="btn-ketchup min-h-11 px-4 text-sm"
                  aria-label={`Adicionar ${item.nome} ao pedido`}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Adicionar
                </button>
              ) : (
                <div className="flex flex-col items-end gap-1.5">
                  <span className="flex items-center gap-1 text-xs font-bold text-zap-700">
                    <Check className="size-3.5" aria-hidden="true" /> No pedido
                  </span>
                  <div className="flex items-center gap-1 rounded-full bg-papel p-1 shadow-suave">
                    <button
                      type="button"
                      onClick={() => alterar(item.id, -1)}
                      className="grid size-9 place-items-center rounded-full text-cafe-800 transition hover:bg-massa"
                      aria-label={`Diminuir quantidade de ${item.nome}`}
                    >
                      <Minus className="size-4" aria-hidden="true" />
                    </button>
                    <span className="w-7 text-center font-bold tabular-nums" aria-live="polite">
                      <span className="sr-only">{item.nome}, quantidade: </span>
                      {qtd}
                    </span>
                    <button
                      type="button"
                      onClick={() => alterar(item.id, 1)}
                      className="grid size-9 place-items-center rounded-full bg-ketchup-600 text-white transition hover:bg-ketchup-700"
                      aria-label={`Aumentar quantidade de ${item.nome}`}
                    >
                      <Plus className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
