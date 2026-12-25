import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useBloom } from '../context/BloomContext';
import { getSupabaseClient } from '../lib/supabase';
import { gateView } from '../lib/syncLogic';
import { PhoneAuth } from './PhoneAuth';

type Mode = 'signin' | 'signup' | 'magic';
const LABELS: Record<Mode, string> = { signin: 'Sign in', signup: 'Create account', magic: 'Magic link' };
const GOALS = [['waterGoal', 'Daily water (glasses)'], ['sleepGoal', 'Sleep (hours)'], ['stepGoal', 'Daily steps'], ['readingGoal', 'Books per year']] as const;

function Panel({ children, onSubmit }: { children: ReactNode; onSubmit?: (e: FormEvent<HTMLFormElement>) => void }) {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16 }}>
      <form className="bloom-card" onSubmit={(e) => { e.preventDefault(); onSubmit?.(e); }}
        style={{ width: '100%', maxWidth: 380, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h1 className="bloom-card-title" style={{ fontSize: 40, textAlign: 'center', margin: 0 }}>Bloom</h1>
        {children}
      </form>
    </main>
  );
}

/** Nothing inside renders without a signed-in user. */
export function LoginGate({ children }: { children: ReactNode }) {
  const { state, authUser, dataReady, syncStatus, supabaseReady, updateProfile, signOut,
    signInWithEmail, signUpWithEmail, signInWithMagicLink, resetPassword } = useBloom();
  const [checking, setChecking] = useState(supabaseReady);
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [completedFor, setCompletedFor] = useState('');
  const [method, setMethod] = useState<'email' | 'phone'>('email');

  useEffect(() => {
    void getSupabaseClient()?.auth.getSession().finally(() => setChecking(false));
  }, []);

  const run = async (action: () => Promise<unknown>, done = '') => {
    setError(''); setNotice(''); setBusy(true);
    try { await action(); setNotice(done); } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); }
    setBusy(false);
  };

  const view = gateView({
    configured: supabaseReady, checking, signedIn: Boolean(authUser), dataReady,
    profileDone: Boolean(authUser && (authUser.profileComplete || completedFor === authUser.id)),
  });
  const messages = (
    <>
      {error && <p role="alert" style={{ color: '#8b362d', margin: 0 }}>{error}</p>}
      {notice && <p role="status" style={{ margin: 0 }}>{notice}</p>}
    </>
  );

  if (view === 'app') return <>{children}</>;

  if (view === 'misconfigured') return (
    <Panel>
      <p role="alert">Bloom can’t start: Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then restart or redeploy.</p>
    </Panel>
  );

  if (view === 'loading') return (
    <Panel>
      {authUser && syncStatus === 'error' ? (
        <>
          <p role="alert">Couldn’t load your data. Check your connection and that the database schema is installed.</p>
          <button type="button" className="btn-espresso" onClick={() => window.location.reload()}>Retry</button>
          <button type="button" className="btn-soft" onClick={() => void signOut()}>Sign out</button>
        </>
      ) : <p style={{ textAlign: 'center' }}>Loading…</p>}
    </Panel>
  );

  if (view === 'profile' && authUser) return (
    <Panel onSubmit={(e) => {
      const data = new FormData(e.currentTarget);
      const name = String(data.get('name')).trim();
      if (!name) return setError('Enter your name.');
      void run(async () => {
        const { error: failed } = await getSupabaseClient()!.auth.updateUser({ data: { name, profile_complete: true } });
        if (failed) throw failed;
        updateProfile({ name, ...Object.fromEntries(GOALS.map(([key]) => [key, Number(data.get(key))])) });
        setCompletedFor(authUser.id);
      });
    }}>
      <p style={{ margin: 0 }}>Complete your profile</p>
      <label className="field-label">Name<input name="name" className="field-input" defaultValue={state.profile.name} required /></label>
      {GOALS.map(([key, label]) => (
        <label key={key} className="field-label">{label}<input name={key} type="number" min={1} className="field-input" defaultValue={state.profile[key]} required /></label>
      ))}
      {messages}
      <button type="submit" className="btn-espresso" disabled={busy}>Enter Bloom</button>
      <button type="button" className="btn-soft" onClick={() => void signOut()}>Sign out</button>
    </Panel>
  );

  const methods = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <button type="button" className={method === 'email' ? 'btn-espresso' : 'btn-soft'} onClick={() => setMethod('email')}>Continue with Email</button>
      <button type="button" className={method === 'phone' ? 'btn-espresso' : 'btn-soft'} onClick={() => setMethod('phone')}>Continue with Phone</button>
    </div>
  );

  // PhoneAuth has its own form, so it cannot sit inside Panel's form.
  if (method === 'phone') return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16 }}>
      <div className="bloom-card" style={{ width: '100%', maxWidth: 380, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h1 className="bloom-card-title" style={{ fontSize: 40, textAlign: 'center', margin: 0 }}>Bloom</h1>
        {methods}
        <PhoneAuth />
      </div>
    </main>
  );

  return (
    <Panel onSubmit={() => {
      if (mode === 'signin') void run(() => signInWithEmail(email, password));
      else if (mode === 'signup') void run(() => signUpWithEmail(email, password, ''), 'Check your email to confirm your account.');
      else void run(() => signInWithMagicLink(email), 'Check your email for the sign-in link.');
    }}>
      {methods}
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
        {(Object.keys(LABELS) as Mode[]).map((m) => (
          <button key={m} type="button" className={mode === m ? 'btn-espresso' : 'btn-soft'} onClick={() => setMode(m)}>{LABELS[m]}</button>
        ))}
      </div>
      <label className="field-label">Email<input type="email" className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
      {mode !== 'magic' && (
        <label className="field-label">Password<input type="password" className="field-input" minLength={mode === 'signup' ? 8 : undefined} value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
      )}
      {messages}
      <button type="submit" className="btn-espresso" disabled={busy}>{busy ? 'Please wait…' : LABELS[mode]}</button>
      {mode === 'signin' && (
        <button type="button" onClick={() => email ? void run(() => resetPassword(email), 'Password reset link sent.') : setError('Enter your email first.')}>Forgot password?</button>
      )}
    </Panel>
  );
}