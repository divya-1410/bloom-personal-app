import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { createSeedState } from '../data/seed';
import { getSupabaseClient, fetchCloudState, pushCloudState } from '../lib/supabase';
import { decide, stateKey, type SyncMeta } from '../lib/syncLogic';
import type { AuthUser, BloomState, SyncStatus } from '../types/bloom';

type Toast = (text: string, tone?: 'info' | 'success' | 'error') => void;

function read<T>(key: string): T | null {
  try { return JSON.parse(localStorage.getItem(key) || 'null') as T; } catch { return null; }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

function forget(userId: string) {
  for (const suffix of ['', ':meta', ':conflict']) localStorage.removeItem(stateKey(userId) + suffix);
}

/** Empty account: keeps the starter habits and rituals, none of the sample history. */
function blankState(user: AuthUser): BloomState {
  const s = createSeedState();
  return {
    ...s,
    profile: { ...s.profile, name: user.name || user.email.split('@')[0] || '', email: user.email },
    habits: s.habits.map((h) => ({ ...h, streak: 0 })),
    habitLogs: {}, consistencyHistory: {}, waterLogs: {}, sleepLogs: {}, wellnessDays: {},
    moodEntries: [], tasks: [], books: [], quotes: [], goals: [], visionBoard: [], journalEntries: [],
    xpTotal: 0, xpToday: 0,
  };
}

export function useCloudSync(
  state: BloomState,
  setState: Dispatch<SetStateAction<BloomState>>,
  loadGuest: () => BloomState,
  pushToast: Toast,
  configVersion: number
) {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [ready, setReady] = useState(0);
  const [cached, setCached] = useState(false);
  const owner = useRef<string | null>(null);
  const hydrated = useRef(false);
  const synced = useRef<BloomState | null>(null);
  const meta = useRef<SyncMeta>({ base: null, dirty: false });
  const latest = useRef(state);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  latest.current = state;

  // Persist under the current owner's key only.
  useEffect(() => {
    if (!owner.current) return; // nothing is stored while signed out
    const key = stateKey(owner.current);
    write(key, state);
    if (synced.current !== state) meta.current.dirty = true;
    write(`${key}:meta`, meta.current);
  }, [state]);

  const show = useCallback((next: BloomState) => {
    latest.current = next;
    setState(next);
  }, [setState]);

  // Writes run one at a time and only if the cloud copy has not moved.
  const push = useCallback((userId: string) => {
    const run = queue.current.then(async () => {
      if (owner.current !== userId || !hydrated.current) return false;
      const snapshot = latest.current;
      setSyncStatus('syncing');
      try {
        const at = await pushCloudState(userId, snapshot, meta.current.base);
        if (owner.current !== userId) return false;
        meta.current = { base: at, dirty: latest.current !== snapshot };
        synced.current = snapshot;
        write(`${stateKey(userId)}:meta`, meta.current);
        setSyncStatus('synced');
        return true;
      } catch {
        setSyncStatus('error');
        return false;
      }
    });
    queue.current = run;
    return run;
  }, []);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) return;

    const hydrate = async (user: AuthUser) => {
      const key = stateKey(user.id);
      const cache = read<BloomState>(key);
      meta.current = read<SyncMeta>(`${key}:meta`) || { base: null, dirty: false };
      owner.current = user.id;
      setReady(0);
      setCached(Boolean(cache));
      hydrated.current = false;
      const shown = cache || blankState(user);
      synced.current = shown;
      show(shown);
      setSyncStatus('syncing');
      try {
        const remote = await fetchCloudState(user.id);
        if (owner.current !== user.id) return;
        const dirty = meta.current.dirty || latest.current !== shown;
        const choice = decide(Boolean(cache) || dirty, { base: meta.current.base, dirty }, remote?.updatedAt ?? null);
        hydrated.current = true;
        if (remote && choice !== 'cache') {
          if (choice === 'conflict') {
            write(`${key}:conflict`, latest.current);
            pushToast('Cloud copy was newer. This device’s copy was backed up.', 'info');
          }
          meta.current = { base: remote.updatedAt, dirty: false };
          synced.current = remote.state;
          show(remote.state);
          write(`${key}:meta`, meta.current);
          setSyncStatus('synced');
        } else {
          const legacy = choice === 'new' && !localStorage.getItem('bloom_legacy_offered') && read<BloomState>(stateKey(null));
          if (legacy) write('bloom_legacy_offered', 1);
          if (legacy && window.confirm('Copy the data on this device into this account? Choose Cancel to start empty.')) {
            const guest = loadGuest();
            show({ ...guest, profile: { ...guest.profile, name: shown.profile.name, email: user.email } });
          }
          meta.current = { base: remote?.updatedAt ?? null, dirty: true };
          await push(user.id);
        }
        setReady((n) => n + 1);
      } catch {
        if (owner.current === user.id) setSyncStatus('error');
      }
    };

    const leave = () => {
      setAuthUser(null);
      setSyncStatus('local');
      setReady(0);
      setCached(false);
      if (!owner.current) return;
      if (!meta.current.dirty) forget(owner.current);
      owner.current = null;
      hydrated.current = false;
      show(createSeedState()); // placeholder, never visible while signed out
    };

    let current: AuthUser | null = null;
    const { data: sub } = client.auth.onAuthStateChange((event, session) => {
      // Deferred: Supabase calls made inside this callback can deadlock.
      window.setTimeout(() => {
        if (event === 'PASSWORD_RECOVERY') {
          const password = window.prompt('Enter a new password (at least 8 characters)');
          if (password && password.length >= 8) {
            void client.auth.updateUser({ password }).then(({ error }) =>
              pushToast(error ? error.message : 'Password updated', error ? 'error' : 'success'));
          } else pushToast('Password not changed', 'info');
        }
        const u = session?.user;
        if (!u) { current = null; leave(); return; }
        if (current?.id === u.id) return;
        current = { id: u.id, email: u.email || '', phone: u.phone || '', name: u.user_metadata?.name, profileComplete: Boolean(u.user_metadata?.profile_complete) };
        setAuthUser(current);
        void hydrate(current);
      }, 0);
    });

    const onOnline = () => {
      if (!current) return;
      if (hydrated.current) void push(current.id);
      else void hydrate(current);
    };
    window.addEventListener('online', onOnline);

    const channel = client
      .channel('bloom_sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bloom_user_state' }, () => {
        const id = owner.current;
        if (!id || !hydrated.current) return;
        queue.current = queue.current.then(async () => {
          const remote = await fetchCloudState(id).catch(() => null);
          if (!remote || owner.current !== id || remote.updatedAt === meta.current.base) return;
          if (meta.current.dirty) write(`${stateKey(id)}:conflict`, latest.current);
          meta.current = { base: remote.updatedAt, dirty: false };
          synced.current = remote.state;
          show(remote.state);
        });
      })
      .subscribe();

    return () => {
      sub.subscription.unsubscribe();
      window.removeEventListener('online', onOnline);
      void client.removeChannel(channel);
      leave();
    };
  }, [configVersion, loadGuest, push, pushToast, show]);

  useEffect(() => {
    if (!authUser || !hydrated.current || synced.current === state) return;
    const timer = window.setTimeout(() => void push(authUser.id), 900);
    return () => window.clearTimeout(timer);
  }, [state, authUser, ready, push]);

  const signOut = useCallback(async () => {
    const id = owner.current;
    if (id && meta.current.dirty) await push(id);
    if (id && meta.current.dirty && !window.confirm('Some changes are not synced and will be lost. Sign out anyway?')) return;
    meta.current.dirty = false;
    await getSupabaseClient()?.auth.signOut();
    if (id) window.setTimeout(() => forget(id), 100);
    sessionStorage.clear();
    pushToast('Signed out', 'info');
  }, [push, pushToast]);

  const syncNow = useCallback(async () => {
    if (!authUser) return pushToast('Saved locally on this device', 'info');
    const ok = await push(authUser.id);
    pushToast(ok ? 'Synced to cloud' : 'Sync failed. Reload to get the latest cloud copy.', ok ? 'success' : 'error');
  }, [authUser, push, pushToast]);

  return { authUser, syncStatus, signOut, syncNow, dataReady: ready > 0 || cached };
}