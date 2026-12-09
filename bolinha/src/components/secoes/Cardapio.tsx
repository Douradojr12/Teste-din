import { Foto } from '@/components/Foto';
import { ItensCategoria } from '@/components/pedido/ItensCategoria';
import { cardapio, cardapioTemItens, type CategoriaCardapio } from '@/content/cardapio';
import { site } from '@/content/site';
import { linkWhatsApp } from '@/lib/contato';

const msgCategoria = (c: CategoriaCardapio) =>
  `Olá! Gostaria de consultar as opções de ${c.nome.toLowerCase()} e os preços.`;

export function Cardapio() {
  const faixa = site.faixaDePreco ? ` A faixa de preço típica é de R$ ${site.faixaDePreco.min} a R$ ${site.faixaDePreco.max}.` : '';

  return (
    <section id="cardapio" aria-labelledby="titulo-cardapio" className="bg-papel py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl" data-revelar>
          <h2 id="titulo-cardapio" className="titulo-secao">
            Cardápio
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-cafe-700">
            {cardapioTemItens
              ? `Escolha seus itens, revise o pedido e envie pelo WhatsApp. Itens, preços e disponibilidade são confirmados pelo Bolinha na resposta.${faixa}`
              : `Consulte as opções e os preços pelo WhatsApp.${faixa}`}
          </p>
        </div>

        {cardapioTemItens ? (
          <div className="mt-10 space-y-14">
            {cardapio.map((c) => (
              <div key={c.id} data-revelar>
                <h3 className="font-display text-3xl font-semibold">{c.nome}</h3>
                {c.itens.length > 0 ? (
                  <ItensCategoria categoriaId={c.id} />
                ) : (
                  <p className="mt-4 text-cafe-700">
                    Consulte as opções de {c.nome.toLowerCase()} e os preços{' '}
                    <a
                      href={linkWhatsApp(msgCategoria(c))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-zap-700 underline underline-offset-4"
                    >
                      pelo WhatsApp
                      <span className="sr-only"> (abre em nova aba)</span>
                    </a>
                    .
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {cardapio.map((c) => (
              <li
                key={c.id}
                data-revelar
                className="group flex flex-col overflow-hidden rounded-3xl border border-linha bg-creme"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Foto
                    foto={{ arquivo: c.foto, alt: c.fotoAlt, provisoria: true }}
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-3xl font-semibold">{c.nome}</h3>
                  <p className="mt-1 flex-1 text-cafe-700">{c.chamada}</p>
                  <a
                    href={linkWhatsApp(msgCategoria(c))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-zap mt-6 w-full"
                  >
                    Consultar {c.nome.toLowerCase()}
                    <span className="sr-only">pelo WhatsApp (abre em nova aba)</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}

      </div>
    </section>
  );
}
