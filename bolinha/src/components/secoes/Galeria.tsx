import { Foto } from '@/components/Foto';
import { IconeInstagram } from '@/components/Icones';
import { galeria, galeriaTemFotosReais } from '@/content/fotos';
import { site } from '@/content/site';

export function Galeria() {
  return (
    <section aria-labelledby="titulo-galeria" className="bg-papel py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end" data-revelar>
          <div className="max-w-xl">
            <h2 id="titulo-galeria" className="titulo-secao">
              Galeria
            </h2>
            {!galeriaTemFotosReais && (
              <p className="mt-4 text-cafe-700">
                As imagens abaixo são ilustrativas. Fotos reais do Bolinha estão no Instagram.
              </p>
            )}
          </div>
          <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="btn-claro shrink-0">
            <IconeInstagram />
            Ver no Instagram
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        </div>

        {/* Para trocar as fotos, veja src/content/fotos.ts */}
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          {galeria.map((f) => (
            <li key={f.arquivo} data-revelar className="group relative aspect-square overflow-hidden rounded-2xl bg-massa">
              <Foto
                foto={f}
                sizes="(min-width: 768px) 33vw, 50vw"
                className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
