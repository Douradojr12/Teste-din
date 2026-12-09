import { Camera } from 'lucide-react';
import { Foto } from '@/components/Foto';
import { IconeInstagram } from '@/components/Icones';
import { galeria, galeriaTemFotosReais } from '@/content/fotos';
import { site } from '@/content/site';

export function Galeria() {
  return (
    <section aria-labelledby="titulo-galeria" className="bg-papel py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end" data-revelar>
          <div className="max-w-xl">
            <span className="etiqueta">Galeria</span>
            <h2 id="titulo-galeria" className="titulo-secao mt-4">
              Dá água na boca.
            </h2>
            {!galeriaTemFotosReais && (
              <p className="mt-4 flex items-start gap-2 text-cafe-700">
                <Camera className="mt-1 size-5 shrink-0 text-ketchup-600" aria-hidden="true" />
                <span>
                  As imagens abaixo são ilustrativas. Em breve, fotos reais do Bolinha. Enquanto isso, veja as novidades no
                  Instagram.
                </span>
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
          {galeria.map((f, i) => (
            <li
              key={f.arquivo}
              data-revelar
              style={{ '--atraso': `${(i % 3) * 80}ms` } as React.CSSProperties}
              className={`group relative overflow-hidden rounded-3xl bg-massa ${
                i === 0 ? 'aspect-square md:col-span-2 md:row-span-2' : 'aspect-square'
              }`}
            >
              <Foto
                foto={f}
                sizes={i === 0 ? '(min-width: 768px) 66vw, 50vw' : '(min-width: 768px) 33vw, 50vw'}
                className="size-full object-cover transition duration-700 group-hover:scale-[1.06]"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
