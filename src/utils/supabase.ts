import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

// null = accounts are not configured: the app keeps working on this device only.
// PKCE returns e-mail links as ?code=…, because the URL hash belongs to the app's router.
export const supabase = url && key ? createClient(url, key, { auth: { flowType: 'pkce' } }) : null;
