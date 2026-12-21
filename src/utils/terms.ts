export function terms(value: string) {
  return value.normalize('NFKD').replace(/[\p{M}ـ]/gu, '').toLowerCase()
    .replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[گڭ]/g, 'ك')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
