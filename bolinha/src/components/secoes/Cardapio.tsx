import { MessageCircle, Tag } from 'lucide-react';
import { Foto } from '@/components/Foto';
import { IconeWhatsApp } from '@/components/Icones';
import { ItensCategoria } from '@/components/pedido/ItensCategoria';
import { cardapio, cardapioTemItens, type CategoriaCardapio } from '@/content/cardapio';
import { site } from '@/content/site';
import { linkWhatsApp } from '@/lib/contato';

const msgCategoria = (c: CategoriaCardapio) =>
  `Olá! Gostaria de consultar as opções de ${c.nome.toLowerCase()} e os preços.`;

export function Cardapio() {
  return (
    <section id="cardapio" aria-labelledby="titulo-cardapio" className="bg-papel py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center" data-revelar>
          <span className="etiqueta">Cardápio</span>
          <h2 id="titulo-cardapio" className="titulo-secao mt-4">
            O que vai ser hoje?
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-cafe-700">
            {cardapioTemItens
              ? 'Escolha seus itens, revise o pedido e envie pelo WhatsApp. Itens, preços e disponibilidade são confirmados pelo Bolinha na resposta.'
              : 'Consulte as opções e os preços pelo WhatsApp. É só tocar na categoria que você quer e mandar a mensagem.'}
          </p>
          {site.faixaDePreco && (
            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-mostarda-100 px-4 py-2 text-sm font-bold text-cafe-800">
              <Tag className="size-4 text-ketchup-600" aria-hidden="true" />
              Faixa de preço típica: R$ {site.faixaDePreco.min} a R$ {site.faixaDePreco.max}
            </p>
          )}
        </div>

        {cardapioTemItens && (
          <nav aria-label="Categorias do cardápio" className="mt-10 flex flex-wrap justify-center gap-2">
            {cardapio.map((c) => (
              <a
                key={c.id}
                href={`#cat-${c.id}`}
                className="rounded-full border-2 border-linha bg-creme px-5 py-2 font-bold text-cafe-800 transition hover:border-ketchup-600 hover:text-ketchup-700"
              >
                {c.nome}
              </a>
            ))}
          </nav>
        )}

        {cardapioTemItens ? (
          <div className="mt-10 space-y-16">
            {cardapio.map((c) => (
              <div key={c.id} id={`cat-${c.id}`} className="scroll-mt-24" data-revelar>
                <div className="flex items-center gap-4">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-full border-4 border-mostarda-300 sm:size-20">
                    <Foto foto={{ arquivo: c.foto, alt: '', provisoria: false }} sizes="80px" className="size-full object-cover" />
                  </div>
                  <div>
                    <h3 className="font-display text-3xl font-semibold">{c.nome}</h3>
                    <p className="text-cafe-700">{c.chamada}</p>
                  </div>
                </div>
                {c.itens.length > 0 ? (
                  <ItensCategoria categoriaId={c.id} />
                ) : (
                  <p className="mt-5 flex flex-wrap items-center gap-3 rounded-3xl bg-creme p-5 text-cafe-700">
                    Consulte as opções de {c.nome.toLowerCase()} e os preços pelo WhatsApp.
                    <a href={linkWhatsApp(msgCategoria(c))} target="_blank" rel="noopener noreferrer" className="font-bold text-zap-700 underline underline-offset-4">
                      Consultar {c.nome.toLowerCase()}
                      <span className="sr-only"> (abre em nova aba)</span>
                    </a>
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <>
            <ul className="mt-12 grid gap-5 md:grid-cols-3">
              {cardapio.map((c, i) => (
                <li
                  key={c.id}
                  data-revelar
                  style={{ '--atraso': `${i * 90}ms` } as React.CSSProperties}
                  className="group flex flex-col overflow-hidden rounded-4xl bg-creme shadow-suave transition duration-300 hover:-translate-y-1 hover:shadow-alta"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Foto
                      foto={{ arquivo: c.foto, alt: c.fotoAlt, provisoria: true }}
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="size-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-3xl font-semibold">{c.nome}</h3>
                    <p className="mt-1 text-cafe-700">{c.chamada}</p>
                    <p className="mt-4 flex items-start gap-2 text-sm text-cafe-600">
                      <MessageCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      Consulte as opções e os preços pelo WhatsApp.
                    </p>
                    <a
                      href={linkWhatsApp(msgCategoria(c))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-zap mt-6 w-full"
                    >
                      <IconeWhatsApp />
                      Consultar {c.nome.toLowerCase()}
                      <span className="sr-only">(abre em nova aba)</span>
                    </a>
                  </div>
                </li>
              ))}
            </ul>
            <div
              data-revelar
              className="relative mt-10 overflow-hidden rounded-4xl bg-ketchup-600 p-7 text-white sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-9"
            >
              <div aria-hidden="true" className="bolinhas absolute inset-0 text-white/10" />
              <div className="relative">
                <p className="font-display text-2xl font-semibold sm:text-3xl">Já sabe o que quer?</p>
                <p className="mt-1 text-white/90">Mande seu pedido direto pelo WhatsApp. O Bolinha confirma tudo na resposta.</p>
              </div>
              <a
                href={linkWhatsApp()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-mostarda relative mt-5 w-full sm:mt-0 sm:w-auto"
              >
                <IconeWhatsApp />
                Fazer pedido
                <span className="sr-only">pelo WhatsApp (abre em nova aba)</span>
              </a>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
