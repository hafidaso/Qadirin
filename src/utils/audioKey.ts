import type { Lang } from '../types';

/** File name of the recording of a text (FNV-1a hash). */
export function audioKey(text: string, lang: Lang) {
  let hash = 0x811c9dc5;
  for (const char of text) hash = Math.imul(hash ^ char.codePointAt(0)!, 0x01000193);
  return `${lang}/${(hash >>> 0).toString(16).padStart(8, '0')}`;
}
