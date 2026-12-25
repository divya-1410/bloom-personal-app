import { useEffect, useState, type ReactNode } from 'react';
import { useBloom } from '../context/BloomContext';
import { getSupabaseClient } from '../lib/supabase';

type Mode = 'signin' | 'signup' | 'magic';
const LABELS: Record<Mode, string> = { signin: 'Sign in', signup: 'Create account', magic: 'Magic link' };

/** Shows the login page until the person signs in or chooses local mode. */
export function LoginGate({ children, onSetup }: { children: ReactNode; onSetup: () => void }) {
  const { authUser, supabaseReady, signInWithEmail, signUpWithEmail, signInWithMagicLink, resetPassword } = useBloom();
  const [skipped, setSkipped] = useState(() => sessionStorage.getItem('bloom_local') === '1');
  const [checking, setChecking] = useState(() => Boolean(getSupabaseClient()));
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getSupabaseClient()?.auth.getSession().finally(() => setChecking(false));
  }, [supabaseReady]);

  const skip = () => {
    sessionStorage.setItem('bloom_local', '1');
    setSkipped(true);
  };

  const run = async (action: () => Promise<void>) => {
    setError('');
    setBusy(true);
    try { await action(); } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); }
    setBusy(false);
  };

  if (authUser || skipped) return <>{children}</>;
  if (checking) return null;

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16 }}>
      <form className="bloom-card" style={{ width: '100%', maxWidth: 380, display: 'flex', flexDirection: 'column', gap: 12 }}
        onSubmit={(e) => {
          e.preventDefault();
          void run(() => mode === 'signin' ? signInWithEmail(email, password)
            : mode === 'signup' ? signUpWithEmail(email, password, '')
            : signInWithMagicLink(email));
        }}>
        <h1 className="bloom-card-title" style={{ fontSize: 40, textAlign: 'center', margin: 0 }}>Bloom</h1>
        {supabaseReady ? (
          <>
            <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
              {(Object.keys(LABELS) as Mode[]).map((m) => (
                <button key={m} type="button" className={mode === m ? 'btn-espresso' : 'btn-soft'} onClick={() => setMode(m)}>{LABELS[m]}</button>
              ))}
            </div>
            <label className="field-label">Email
              <input type="email" className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            {mode !== 'magic' && (
              <label className="field-label">Password
                <input type="password" className="field-input" minLength={mode === 'signup' ? 8 : undefined} value={password} onChange={(e) => setPassword(e.target.value)} required />
              </label>
            )}
            {error && <p role="alert" style={{ color: '#8b463d', margin: 0 }}>{error}</p>}
            <button type="submit" className="btn-espresso" disabled={busy}>{busy ? 'Please wait…' : LABELS[mode]}</button>
            {mode === 'signin' && (
              <button type="button" onClick={() => email ? void run(() => resetPassword(email)) : setError('Enter your email first.')}>Forgot password?</button>
            )}
          </>
        ) : (
          <>
            <p style={{ textAlign: 'center' }}>Accounts need a Supabase connection.</p>
            <button type="button" className="btn-espresso" onClick={() => { skip(); onSetup(); }}>Connect Supabase</button>
          </>
        )}
        <button type="button" className="btn-soft" onClick={skip}>Continue without an account</button>
      </form>
    </main>
  );
}