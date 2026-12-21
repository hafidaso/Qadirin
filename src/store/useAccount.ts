import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../utils/supabase';
import type { Account, SharedPassport } from '../types';

type LoadState = 'loading' | 'ready' | 'error';

// The signed-in person's answers live in memory and in the database, never in this device's storage.
export function useAccount() {
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [recovering, setRecovering] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [passport, setPassport] = useState<SharedPassport>();
  const [loadState, setLoadState] = useState<LoadState>(supabase ? 'loading' : 'ready');
  const [attempt, setAttempt] = useState(0);
  const saveQueue = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      setEmail(session?.user.email ?? '');
      setUserId(session?.user.id ?? null);
      if (!session) {
        setRecovering(false);
        setLoadState('ready');
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    setAccount(null);
    setPassport(undefined);
    if (!supabase || !userId) return;
    const db = supabase;
    let current = true;
    setLoadState('loading');
    void (async () => {
      const [acc, prof] = await Promise.all([
        db.from('accounts').select('role, org_name, region_code, approved').eq('id', userId).single(),
        db.from('profiles').select('data').eq('user_id', userId).maybeSingle(),
      ]);
      if (!current) return;
      if (acc.error || prof.error) {
        setLoadState('error');
        return;
      }
      setAccount({ id: userId, ...acc.data } as Account);
      setPassport((prof.data?.data as SharedPassport | undefined) ?? undefined);
      setLoadState('ready');
    })();
    return () => {
      current = false;
    };
  }, [userId, attempt]);

  // Saves run one after the other, so an older answer can never overwrite a newer one.
  const savePassport = useCallback(
    (next: SharedPassport): Promise<boolean> => {
      if (!supabase || !userId) return Promise.resolve(false);
      const db = supabase;
      const shareEnabled = passport?.shareEnabled ?? false;
      setPassport(next);
      const run = saveQueue.current.then(async () => {
        const { error } = await db
          .from('profiles')
          .upsert({ user_id: userId, data: next, updated_at: new Date().toISOString() });
        // Answers stay on screen to retry, but sharing must never look changed when it is not.
        if (error) setPassport((shown) => (shown === next ? { ...next, shareEnabled } : shown));
        return !error;
      });
      saveQueue.current = run;
      return run;
    },
    [userId, passport]
  );

  const signOut = useCallback(async () => {
    await saveQueue.current;
    // 'local' always clears this device, even without a connection.
    await supabase?.auth.signOut({ scope: 'local' });
  }, []);

  const deleteAccount = useCallback(async (): Promise<boolean> => {
    if (!supabase) return false;
    const { error } = await supabase.rpc('delete_my_account');
    if (error) return false;
    await supabase.auth.signOut({ scope: 'local' });
    return true;
  }, []);

  return {
    signedIn: Boolean(userId),
    email,
    account,
    passport,
    loadState,
    recovering,
    endRecovery: useCallback(() => setRecovering(false), []),
    retry: useCallback(() => setAttempt((n) => n + 1), []),
    savePassport,
    signOut,
    deleteAccount,
  };
}
