import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../utils/supabase';
import type { PublishedOffer } from '../types';

export type NewOffer = Omit<PublishedOffer, 'id' | 'createdAt'>;

const COLUMNS = {
  title: 'title', tasks: 'tasks', city: 'city', regionCode: 'region_code', disabilities: 'disabilities', contract: 'contract', workMode: 'work_mode',
  salary: 'salary', posts: 'posts', diploma: 'diploma', skills: 'skills', accessRamp: 'access_ramp', accessSanitary: 'access_sanitary',
  accessScreen: 'access_screen', accessWritten: 'access_written', accessRemote: 'access_remote', accessOnboarding: 'access_onboarding',
} as const satisfies Partial<Record<keyof PublishedOffer, string>>;
const FIELDS = Object.keys(COLUMNS) as (keyof typeof COLUMNS)[];

/** The company name is not sent: the database takes it from the checked account. */
export const toRow = (offer: NewOffer) => Object.fromEntries(FIELDS.map((field) => [COLUMNS[field], offer[field]]));

/** The table only accepts codes from the lists, so rows can be used as they are. */
export const fromRow = (row: Record<string, unknown>): PublishedOffer => ({
  ...Object.fromEntries(FIELDS.map((field) => [field, row[COLUMNS[field]]])),
  id: row.id, company: row.company, createdAt: row.created_at, online: true,
}) as PublishedOffer;

/** Offers from every approved company, readable without an account. */
export function useOnlineOffers() {
  const [offers, setOffers] = useState<PublishedOffer[]>([]);
  const [failed, setFailed] = useState(false);
  const refresh = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.rpc('public_offers');
    setFailed(Boolean(error));
    if (data) setOffers((data as Record<string, unknown>[]).map(fromRow));
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  return { offers, failed, refresh };
}

export async function publishOnline(offer: NewOffer): Promise<boolean> {
  return Boolean(supabase) && !(await supabase!.from('offers').insert(toRow(offer))).error;
}

export async function withdrawOnline(id: string): Promise<boolean> {
  return Boolean(supabase) && !(await supabase!.from('offers').update({ withdrawn_at: new Date().toISOString() }).eq('id', id)).error;
}
