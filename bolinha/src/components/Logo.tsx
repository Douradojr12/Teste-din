import { site } from '@/content/site';

/** Logo provisório: uma "bolinha" vermelha com a inicial. Troque por <img src="/logo.svg"> quando houver o oficial. */
export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="relative grid size-11 shrink-0 place-items-center rounded-full bg-ketchup-600 font-display text-2xl font-bold text-creme shadow-[inset_0_-3px_0_rgb(0_0_0/0.18)]"
      >
        <span className="absolute inset-1 rounded-full border-2 border-dotted border-mostarda-400/90" />
        B
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[1.6rem] font-bold tracking-tight ${claro ? 'text-creme' : 'text-ketchup-600'}`}>
          {site.nomeCurto}
        </span>
        <span className={`text-[0.62rem] font-bold tracking-[0.16em] uppercase ${claro ? 'text-creme/75' : 'text-cafe-700'}`}>
          {site.subtitulo}
        </span>
      </span>
    </span>
  );
}
