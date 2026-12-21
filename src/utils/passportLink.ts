import { ALL_SKILLS, NEED_OPTIONS } from '../data/adaptationCatalog';
import type { SharedPassport } from '../types';

// The passport travels inside the URL fragment: it opens on any device and is never sent to a server.
export function encodePassport(p: SharedPassport): string {
  const json = JSON.stringify([p.id, p.candidateDisplayName, p.city, p.diplomaLabel, p.skills, p.needs, p.note]);
  const binary = Array.from(new TextEncoder().encode(json), (b) => String.fromCharCode(b)).join('');
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Links come from outside: anything malformed returns null, unknown skills/needs are dropped.
export function decodePassport(token: string): SharedPassport | null {
  try {
    const binary = atob(token.replace(/-/g, '+').replace(/_/g, '/'));
    const json = new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
    const data: unknown = JSON.parse(json);
    if (!Array.isArray(data)) return null;
    const [id, name, city, diploma, skills, needs, note] = data;
    if (![id, name, city, diploma, note].every((v) => typeof v === 'string')) return null;
    if (!id || !name || !Array.isArray(skills) || !Array.isArray(needs)) return null;
    return {
      id: id.slice(0, 40),
      createdAt: new Date().toISOString(),
      candidateDisplayName: name.slice(0, 60),
      city: city.slice(0, 60),
      diplomaLabel: diploma.slice(0, 120),
      skills: ALL_SKILLS.filter((s) => skills.includes(s)),
      needs: NEED_OPTIONS.map((n) => n.id).filter((n) => needs.includes(n)),
      note: note.slice(0, 300),
      targetEmployerId: '',
      shareEnabled: true,
      employerStatus: 'reviewing',
      employerReply: '',
      needResponses: {},
      origin: 'link',
    };
  } catch {
    return null;
  }
}
