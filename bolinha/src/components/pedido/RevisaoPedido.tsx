'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Bike, Info, Minus, Plus, Store, Trash2, X } from 'lucide-react';
import { usePedido } from './PedidoContext';
import { formatarPreco, linkWhatsApp } from '@/lib/contato';
import { montarMensagemPedido, type DadosCliente, type Modalidade } from '@/lib/mensagemPedido';
import { IconeWhatsApp } from '@/components/Icones';
import { site } from '@/content/site';

const vazio: DadosCliente = { nome: '', endereco: '', referencia: '', observacoes: '' };

/** Janela de revisão e finalização do pedido (abre o WhatsApp com tudo preenchido). */
export function RevisaoPedido() {
  const { linhas, alterar, remover, subtotal, revisaoAberta, fecharRevisao, totalItens } = usePedido();
  const ref = useRef<HTMLDialogElement>(null);
  const [modalidade, setModalidade] = useState<Modalidade | null>(null);
  const [dados, setDados] = useState<DadosCliente>(vazio);
  const [tentou, setTentou] = useState(false);
  const id = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (revisaoAberta && !d.open) d.showModal();
    if (!revisaoAberta && d.open) d.close();
  }, [revisaoAberta]);

  // Se o pedido ficar vazio com a janela aberta, fecha.
  useEffect(() => {
    if (revisaoAberta && totalItens === 0) fecharRevisao();
  }, [revisaoAberta, totalItens, fecharRevisao]);

  const erros = {
    modalidade: !modalidade ? 'Escolha delivery ou retirada/consumo no local.' : '',
    nome: !dados.nome.trim() ? 'Informe seu nome.' : '',
    endereco: modalidade === 'delivery' && !dados.endereco.trim() ? 'Informe o endereço de entrega.' : '',
  };
  const valido = !erros.modalidade && !erros.nome && !erros.endereco;

  function finalizar(e: React.FormEvent) {
    e.preventDefault();
    setTentou(true);
    if (!valido || !modalidade) {
      // Leva o foco ao primeiro campo com problema.
      const seletor = erros.modalidade ? 'input[name="modalidade"]' : erros.nome ? `#${CSS.escape(`${id}-nome`)}` : `#${CSS.escape(`${id}-endereco`)}`;
      ref.current?.querySelector<HTMLElement>(seletor)?.focus();
      return;
    }
    const msg = montarMensagemPedido(linhas, modalidade, dados, subtotal);
    window.open(linkWhatsApp(msg), '_blank', 'noopener,noreferrer');
  }

  const campo = (k: keyof DadosCliente) => ({
    value: dados[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setDados((d) => ({ ...d, [k]: e.target.value })),
  });

  const inputCls =
    'mt-1.5 w-full rounded-2xl border-2 border-linha bg-white px-4 py-3 text-base text-cafe-900 placeholder:text-cafe-600/70 transition focus:border-ketchup-500 focus:outline-none focus-visible:outline-none aria-[invalid=true]:border-ketchup-600';

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-titulo`}
      onClose={fecharRevisao}
      onClick={(e) => e.target === ref.current && fecharRevisao()}
      className="m-0 mt-auto max-h-[92dvh] w-full max-w-none rounded-t-4xl bg-creme p-0 text-cafe-900 shadow-alta open:animate-pop sm:m-auto sm:max-h-[88dvh] sm:max-w-xl sm:rounded-4xl"
    >
      <form onSubmit={finalizar} noValidate className="flex max-h-[inherit] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-linha px-5 py-4 sm:px-7">
          <h2 id={`${id}-titulo`} className="font-display text-2xl font-semibold">
            Seu pedido
          </h2>
          <button
            type="button"
            onClick={fecharRevisao}
            className="grid size-11 place-items-center rounded-full bg-papel text-cafe-800 transition hover:bg-massa"
            aria-label="Fechar revisão do pedido"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 space-y-7 overflow-y-auto px-5 py-5 sm:px-7">
          {/* Itens */}
          <section aria-labelledby={`${id}-itens`}>
            <h3 id={`${id}-itens`} className="sr-only">
              Itens
            </h3>
            <ul className="divide-y divide-linha rounded-3xl bg-papel px-4">
              {linhas.map(({ item, quantidade }) => (
                <li key={item.id} className="flex items-center gap-3 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{item.nome}</p>
                    <p className="text-sm text-cafe-600">
                      {typeof item.preco === 'number' ? `${formatarPreco(item.preco)} cada` : 'Preço a confirmar'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-full bg-creme p-1">
                    <button
                      type="button"
                      onClick={() => (quantidade === 1 ? remover(item.id) : alterar(item.id, -1))}
                      className="grid size-9 place-items-center rounded-full text-cafe-800 transition hover:bg-massa"
                      aria-label={quantidade === 1 ? `Remover ${item.nome}` : `Diminuir quantidade de ${item.nome}`}
                    >
                      {quantidade === 1 ? <Trash2 className="size-4" aria-hidden="true" /> : <Minus className="size-4" aria-hidden="true" />}
                    </button>
                    <span className="w-7 text-center font-bold tabular-nums" aria-live="polite">
                      <span className="sr-only">Quantidade: </span>
                      {quantidade}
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
                </li>
              ))}
            </ul>
            {subtotal !== null && (
              <p className="mt-3 flex justify-between px-1 text-base">
                <span className="text-cafe-700">Subtotal dos itens</span>
                <strong className="tabular-nums">{formatarPreco(subtotal)}</strong>
              </p>
            )}
          </section>

          {/* Modalidade */}
          <fieldset>
            <legend className="font-display text-lg font-semibold">Como você quer receber?</legend>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {(
                [
                  { v: 'delivery', rotulo: 'Delivery', desc: 'Receber no endereço', Icone: Bike, mostrar: site.atendimento.delivery },
                  { v: 'local', rotulo: 'No local', desc: 'Retirar ou comer aí', Icone: Store, mostrar: site.atendimento.noLocal },
                ] as const
              )
                .filter((o) => o.mostrar)
                .map(({ v, rotulo, desc, Icone }) => (
                  <label
                    key={v}
                    className={`relative flex cursor-pointer flex-col gap-1 rounded-3xl border-2 ${tentou && erros.modalidade ? 'border-ketchup-600' : 'border-linha'} bg-papel p-4 transition hover:border-cafe-600/40 has-checked:border-ketchup-600 has-checked:bg-ketchup-100/60 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-mostarda-400`}
                  >
                    <input
                      type="radio"
                      name="modalidade"
                      value={v}
                      checked={modalidade === v}
                      onChange={() => setModalidade(v)}
                      className="sr-only"
                      aria-describedby={tentou && erros.modalidade ? `${id}-erro-modalidade` : undefined}
                    />
                    <Icone className="size-6 text-ketchup-600" aria-hidden="true" />
                    <span className="font-bold">{rotulo}</span>
                    <span className="text-sm text-cafe-600">{desc}</span>
                  </label>
                ))}
            </div>
            {tentou && erros.modalidade && (
              <p id={`${id}-erro-modalidade`} className="mt-2 text-sm font-semibold text-ketchup-700">
                {erros.modalidade}
              </p>
            )}
          </fieldset>

          {/* Dados */}
          <fieldset className="space-y-4">
            <legend className="font-display text-lg font-semibold">Seus dados</legend>
            <div>
              <label htmlFor={`${id}-nome`} className="text-sm font-bold">
                Nome <span className="font-normal text-cafe-600">(obrigatório)</span>
              </label>
              <input
                id={`${id}-nome`}
                type="text"
                autoComplete="name"
                className={inputCls}
                aria-invalid={tentou && !!erros.nome}
                aria-describedby={tentou && erros.nome ? `${id}-erro-nome` : undefined}
                {...campo('nome')}
              />
              {tentou && erros.nome && (
                <p id={`${id}-erro-nome`} className="mt-1.5 text-sm font-semibold text-ketchup-700">
                  {erros.nome}
                </p>
              )}
            </div>

            {modalidade === 'delivery' && (
              <>
                <div>
                  <label htmlFor={`${id}-endereco`} className="text-sm font-bold">
                    Endereço de entrega <span className="font-normal text-cafe-600">(obrigatório)</span>
                  </label>
                  <input
                    id={`${id}-endereco`}
                    type="text"
                    autoComplete="street-address"
                    placeholder="Rua, número e bairro"
                    className={inputCls}
                    aria-invalid={tentou && !!erros.endereco}
                    aria-describedby={tentou && erros.endereco ? `${id}-erro-endereco` : undefined}
                    {...campo('endereco')}
                  />
                  {tentou && erros.endereco && (
                    <p id={`${id}-erro-endereco`} className="mt-1.5 text-sm font-semibold text-ketchup-700">
                      {erros.endereco}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor={`${id}-ref`} className="text-sm font-bold">
                    Ponto de referência <span className="font-normal text-cafe-600">(opcional)</span>
                  </label>
                  <input id={`${id}-ref`} type="text" className={inputCls} {...campo('referencia')} />
                </div>
              </>
            )}

            <div>
              <label htmlFor={`${id}-obs`} className="text-sm font-bold">
                Observações <span className="font-normal text-cafe-600">(opcional)</span>
              </label>
              <textarea
                id={`${id}-obs`}
                rows={2}
                placeholder="Ex.: sem cebola, troco para R$ 50..."
                className={`${inputCls} resize-y`}
                {...campo('observacoes')}
              />
            </div>
          </fieldset>

          <p className="flex gap-3 rounded-3xl bg-mostarda-100 p-4 text-sm leading-relaxed text-cafe-800">
            <Info className="mt-0.5 size-5 shrink-0 text-cafe-700" aria-hidden="true" />
            <span>
              Ao finalizar, o WhatsApp abre com o pedido escrito para você enviar. <strong>O pedido só fica confirmado depois que o Bolinha responder</strong>, informando disponibilidade, valor total{site.atendimento.delivery ? ', taxa e prazo de entrega' : ''}. Seus dados não ficam salvos neste site.
            </span>
          </p>
        </div>

        <footer className="border-t border-linha px-5 py-4 sm:px-7">
          <button type="submit" className="btn-zap w-full text-lg">
            <IconeWhatsApp className="size-6" />
            Finalizar pedido no WhatsApp
          </button>
        </footer>
      </form>
    </dialog>
  );
}
