/* eslint-disable @next/next/no-img-element -- fotos pré-otimizadas por `npm run images` (site estático) */
import type { Foto as TFoto } from '@/content/fotos';

type Props = {
  foto: Pick<TFoto, 'arquivo' | 'alt' | 'provisoria'>;
  /** Tamanho aproximado exibido, para o navegador escolher a versão certa. */
  sizes?: string;
  className?: string;
  /** Use `true` só na foto principal do topo da página. */
  prioridade?: boolean;
  /** Mostra o selo "Imagem ilustrativa" quando a foto ainda é provisória. */
  selo?: boolean;
};

export function Foto({ foto, sizes = '100vw', className = '', prioridade = false, selo = true }: Props) {
  const base = `/fotos/${foto.arquivo}`;
  return (
    <>
      <img
        src={`${base}-1280.webp`}
        srcSet={`${base}-640.webp 640w, ${base}-1280.webp 1280w`}
        sizes={sizes}
        alt={foto.alt}
        width={1280}
        height={960}
        loading={prioridade ? 'eager' : 'lazy'}
        fetchPriority={prioridade ? 'high' : 'auto'}
        decoding="async"
        className={className}
      />
      {selo && foto.provisoria && (
        <span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-full bg-cafe-950/75 px-2.5 py-1 text-[0.7rem] font-semibold text-white backdrop-blur-sm">
          Imagem ilustrativa
        </span>
      )}
    </>
  );
}
