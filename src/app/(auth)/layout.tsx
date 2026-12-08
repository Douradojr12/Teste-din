import { Logo, SLOGAN } from '@/components/ui/Logo';
import { RecipeCover } from '@/components/recipe/RecipeCover';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">{children}</main>
      </div>
      <aside className="relative hidden overflow-hidden bg-forest-950 lg:block">
        <div className="absolute inset-0 grid grid-cols-2 gap-5 p-10 opacity-90">
          {[
            ['bowl-de-frango-com-quinoa', 'verde'],
            ['mousse-de-maracuja', 'limao'],
            ['panqueca-de-banana', 'terra'],
            ['salmao-assado', 'tomate'],
          ].map(([s, t], i) => (
            <RecipeCover key={s} slug={s} title="" tone={t} className={`rounded-[2rem] ${i % 2 ? 'mt-16' : ''} animate-fade-up`} />
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950 via-forest-950/85 to-transparent p-12 pt-40">
          <p className="max-w-md font-display text-4xl leading-tight text-cream">Comer saudável nunca foi tão gostoso.</p>
          <p className="mt-3 text-cream/70">{SLOGAN}</p>
        </div>
      </aside>
    </div>
  );
}
