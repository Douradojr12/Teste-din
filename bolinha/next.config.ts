import type { NextConfig } from 'next';

// Site 100% estático: `npm run build` gera a pasta `out/`, que pode ser
// publicada em qualquer hospedagem (Vercel, Netlify, GitHub Pages, cPanel...).
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  poweredByHeader: false,
  // As fotos já são otimizadas antes (npm run images), por isso não usamos o otimizador do Next.
  images: { unoptimized: true },
  // Este site fica numa subpasta do repositório: fixa a raiz para não misturar com o projeto ao lado.
  outputFileTracingRoot: __dirname,
  turbopack: {
    root: __dirname,
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
