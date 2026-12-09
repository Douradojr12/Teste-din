// Otimiza as fotos do site.
//
// Como usar:
//   1. Coloque a foto original (JPG, PNG, WEBP ou AVIF) na pasta `imagens/`
//      usando o MESMO nome do arquivo que você quer substituir
//      (ex.: imagens/destaque.jpg, imagens/galeria-1.jpg).
//   2. Rode `npm run images`.
//   3. As versões leves aparecem em `public/fotos/` (640 px e 1280 px, em WebP).
//
// Também gera a imagem de compartilhamento `public/og.jpg` (1200x630) a partir de `destaque`.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const inDir = path.join(root, 'imagens');
const outDir = path.join(root, 'public', 'fotos');
const widths = [640, 1280];

fs.mkdirSync(outDir, { recursive: true });
const files = fs.existsSync(inDir)
  ? fs.readdirSync(inDir).filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f))
  : [];

if (files.length === 0) {
  console.log('Nenhuma foto encontrada em imagens/. Nada a fazer.');
  process.exit(0);
}

for (const file of files) {
  const name = path.parse(file).name;
  const input = path.join(inDir, file);
  for (const w of widths) {
    const out = path.join(outDir, `${name}-${w}.webp`);
    await sharp(input)
      .rotate() // respeita a orientação da câmera do celular
      .resize({ width: w, height: Math.round((w * 3) / 4), fit: 'cover', position: 'attention' })
      .webp({ quality: 74, effort: 5 })
      .toFile(out);
  }
  console.log(`✓ ${file}`);

  if (name === 'destaque') {
    await sharp(input)
      .rotate()
      .resize({ width: 1200, height: 630, fit: 'cover', position: 'attention' })
      .jpeg({ quality: 78, mozjpeg: true })
      .toFile(path.join(root, 'public', 'og.jpg'));
    console.log('✓ og.jpg (imagem de compartilhamento)');
  }
}
