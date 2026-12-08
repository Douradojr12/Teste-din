/** Normaliza texto para comparação: minúsculas, sem acentos, espaços simples. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Remove plural simples do português para comparar "ovos" com "ovo", "bananas" com "banana". */
export function singular(word: string): string {
  if (word.length > 4 && word.endsWith('oes')) return word.slice(0, -3) + 'ao';
  if (word.length > 4 && word.endsWith('aes')) return word.slice(0, -3) + 'ao';
  if (word.length > 3 && word.endsWith('s')) return word.slice(0, -1);
  return word;
}

/** true se `term` aparece em `text` como palavra(s) inteira(s), ignorando acentos e plural. */
export function containsTerm(text: string, term: string): boolean {
  const t = normalize(text).split(' ').map(singular).join(' ');
  const q = normalize(term).split(' ').map(singular).join(' ');
  if (!q) return false;
  return (' ' + t + ' ').includes(' ' + q + ' ');
}
