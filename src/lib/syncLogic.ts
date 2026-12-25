export const GUEST_KEY = 'bloom_app_state_v1';
export const stateKey = (userId: string | null) => (userId ? `${GUEST_KEY}:${userId}` : GUEST_KEY);

export interface SyncMeta { base: string | null; dirty: boolean }

/** Which copy wins at sign-in. A fresh device never outranks the cloud. */
export function decide(hasCache: boolean, meta: SyncMeta, remoteAt: string | null) {
  if (!remoteAt) return hasCache ? 'cache' : 'new';
  if (hasCache && meta.dirty) return meta.base === remoteAt ? 'cache' : 'conflict';
  return 'remote';
}

export type GateView = 'misconfigured' | 'loading' | 'signin' | 'profile' | 'app';

/** The app is reachable only by a signed-in user with loaded data and a completed profile. */
export function gateView(s: { configured: boolean; checking: boolean; signedIn: boolean; dataReady: boolean; profileDone: boolean }): GateView {
  if (!s.configured) return 'misconfigured';
  if (s.checking) return 'loading';
  if (!s.signedIn) return 'signin';
  if (!s.dataReady) return 'loading';
  return s.profileDone ? 'app' : 'profile';
}