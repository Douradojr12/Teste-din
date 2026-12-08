import '@fontsource-variable/fraunces';
import '@fontsource-variable/manrope';
import type { Metadata, Viewport } from 'next';
import { ToastProvider } from '@/components/ui/Toast';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Garfo Leve — Receitas fitness feitas para o seu paladar', template: '%s · Garfo Leve' },
  description:
    'Receitas fitness personalizadas para o seu paladar, rotina e orçamento. Informação nutricional calculada pela tabela TACO, planejamento semanal e lista de compras.',
  applicationName: 'Garfo Leve',
  openGraph: { type: 'website', locale: 'pt_BR', siteName: 'Garfo Leve' },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#fbf7ef',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-cream text-ink">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
