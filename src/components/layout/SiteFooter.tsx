import Link from 'next/link';
import { Logo, SLOGAN } from '../ui/Logo';

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-forest-950 text-cream/80 print:hidden">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-3 max-w-xs text-sm">{SLOGAN}</p>
          <p className="mt-6 max-w-sm text-xs leading-relaxed text-cream/55">
            As receitas e informações nutricionais têm caráter informativo e não substituem acompanhamento de nutricionista ou médico. As imagens dos pratos são ilustrações geradas por IA, salvo indicação.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-cream">Produto</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-lime-400" href="/receitas">Receitas</Link></li>
            <li><Link className="hover:text-lime-400" href="/#planos">Planos</Link></li>
            <li><Link className="hover:text-lime-400" href="/#como-funciona">Como funciona</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-cream">Conta</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-lime-400" href="/entrar">Entrar</Link></li>
            <li><Link className="hover:text-lime-400" href="/cadastro">Criar conta</Link></li>
            <li><Link className="hover:text-lime-400" href="/conta">Minha assinatura</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-cream">Legal</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-lime-400" href="/termos">Termos de uso</Link></li>
            <li><Link className="hover:text-lime-400" href="/privacidade">Privacidade (LGPD)</Link></li>
            <li><Link className="hover:text-lime-400" href="/#perguntas">Perguntas frequentes</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-cream/50 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Garfo Leve</p>
          <p>Composição nutricional: TACO 4ª ed. (NEPA/Unicamp)</p>
        </div>
      </div>
    </footer>
  );
}
