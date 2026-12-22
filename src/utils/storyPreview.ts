import type { Lang } from '../types';
export function storyPreview(name: string, lang: Lang) {
  return '/media/story/' + name + (lang === 'fr' || name === 'sources' ? '' : '-' + lang) + '.webp';
}
