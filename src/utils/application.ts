import { offerLabel } from './discovery';
import type { Lang, PublishedOffer, SharedPassport } from '../types';

/** Apply, or withdraw. A first application starts with a clean answer from the company. */
export function toggleApplication(p: SharedPassport, offerId: string): Partial<SharedPassport> {
  const applied = p.appliedOfferIds ?? [];
  if (applied.includes(offerId)) return { appliedOfferIds: applied.filter((id) => id !== offerId) };
  return {
    appliedOfferIds: [...applied, offerId],
    ...(!applied.length && { employerStatus: 'new' as const, employerReply: '', needResponses: {} }),
  };
}

/** Tells the demo company by e-mail. False when e-mail is not set up or fails: the application itself is already saved. */
export async function notifyDemoCompany(offer: PublishedOffer, lang: Lang): Promise<boolean> {
  try {
    const res = await fetch('/api/application', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ offerId: offer.id, title: offerLabel(offer, lang).title, company: offer.company, lang }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
