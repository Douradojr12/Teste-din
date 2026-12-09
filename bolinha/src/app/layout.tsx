import '@fontsource-variable/fredoka';
import '@fontsource-variable/manrope';
import type { Metadata, Viewport } from 'next';
import { enderecoCompleto, site } from '@/content/site';
import { fotoDestaque } from '@/content/fotos';
import { linkWhatsApp } from '@/lib/contato';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

const titulo = `${site.nome} | Lanches e delivery em ${site.cidade} – ${site.estado}`;
const descricao = `${site.nome} em ${site.cidade} – ${site.estado}. Consumo no local e delivery. Aberto todos os dias, das 10h às 15h e das 19h à 1h. Peça pelo WhatsApp ${site.telefone}.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: titulo,
  description: descricao,
  applicationName: site.nome,
  keywords: [
    'Bolinha',
    'restaurante em Douradina',
    'lanchonete em Douradina',
    'lanches Douradina PR',
    'delivery Douradina',
    'porções',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: site.nome,
    title: titulo,
    description: descricao,
    url: '/',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: fotoDestaque.alt }],
  },
  twitter: { card: 'summary_large_image', title: titulo, description: descricao, images: ['/og.jpg'] },
  robots: { index: true, follow: true },
  other: {
    'geo.region': 'BR-PR',
    'geo.placename': `${site.cidade}, ${site.estado}`,
  },
};

export const viewport: Viewport = {
  themeColor: '#c62a1f',
  width: 'device-width',
  initialScale: 1,
};

/** Dados estruturados para o Google (busca local). Usa apenas informações confirmadas. */
const dadosEstruturados = {
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  name: site.nome,
  url: siteUrl,
  image: `${siteUrl}/og.jpg`,
  telephone: `+${site.telefoneInternacional}`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.endereco.logradouro,
    addressLocality: site.endereco.cidade,
    addressRegion: site.endereco.estado,
    postalCode: site.endereco.cep,
    addressCountry: 'BR',
  },
  openingHoursSpecification: site.horarios.turnos.map((t) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: t.abre,
    closes: t.fecha,
  })),
  ...(site.faixaDePreco ? { priceRange: `R$ ${site.faixaDePreco.min}–${site.faixaDePreco.max}` } : {}),
  sameAs: [site.instagram.url],
  potentialAction: { '@type': 'OrderAction', target: linkWhatsApp() },
  description: `Restaurante e lanchonete em ${enderecoCompleto}. Consumo no local e delivery.`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        {/* Marca que o JavaScript está ativo, para as animações de entrada (sem JS, tudo aparece normalmente). */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(dadosEstruturados).replace(/</g, '\\u003c') }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
