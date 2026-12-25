import { useEffect, useState, type FormEvent } from 'react';
import { getSupabaseClient } from '../lib/supabase';
import { COUNTRIES, isOtp, toE164 } from '../lib/phone';

const COOLDOWN_MS = 60_000;
let lastSentAt = 0; // survives switching between Email and Phone

export function PhoneAuth() {
  const [register, setRegister] = useState(false);
  const [code, setCode] = useState('91');
  const [local, setLocal] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const wait = Math.max(0, Math.ceil((lastSentAt + COOLDOWN_MS - now) / 1000));

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const send = async (phone: string | null) => {
    if (!phone) return setError('Enter a valid phone number.');
    if (wait) return setError(`Wait ${wait}s before requesting another code.`);
    setBusy(true); setError('');
    const { error: failed } = await getSupabaseClient()!.auth.signInWithOtp({ phone, options: { shouldCreateUser: register } });
    setBusy(false);
    if (failed) {
      return setError(/signups not allowed/i.test(failed.message) ? 'No account uses this number. Choose “Create account”.' : failed.message);
    }
    lastSentAt = Date.now(); setNow(lastSentAt); setSentTo(phone); setOtp('');
  };

  const verify = async (e: FormEvent) => {
    e.preventDefault();
    if (!isOtp(otp)) return setError('Enter the 6-digit code.');
    setBusy(true); setError('');
    // Success creates the session; the login gate reacts to it.
    const { error: failed } = await getSupabaseClient()!.auth.verifyOtp({ phone: sentTo, token: otp, type: 'sms' });
    setBusy(false);
    if (failed) setError(/expired|invalid/i.test(failed.message) ? 'That code is wrong or has expired. Try again or resend it.' : failed.message);
  };

  return (
    <form onSubmit={sentTo ? verify : (e) => { e.preventDefault(); void send(toE164(code, local)); }}
      style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {!sentTo ? (
        <>
          <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
            <button type="button" className={register ? 'btn-soft' : 'btn-espresso'} onClick={() => setRegister(false)}>Sign in</button>
            <button type="button" className={register ? 'btn-espresso' : 'btn-soft'} onClick={() => setRegister(true)}>Create account</button>
          </div>
          <label className="field-label">Country
            <select className="field-select" value={code} onChange={(e) => setCode(e.target.value)}>
              {COUNTRIES.map(([name, dial]) => <option key={dial} value={dial}>{name} (+{dial})</option>)}
            </select>
          </label>
          <label className="field-label">Phone number
            <input type="tel" inputMode="tel" autoComplete="tel-national" className="field-input" value={local} onChange={(e) => setLocal(e.target.value)} required />
          </label>
        </>
      ) : (
        <>
          <p style={{ margin: 0 }}>Enter the code sent to {sentTo}</p>
          <label className="field-label">6-digit code
            <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="field-input" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} autoFocus />
          </label>
        </>
      )}
      {error && <p role="alert" style={{ color: '#8b362d', margin: 0 }}>{error}</p>}
      <button type="submit" className="btn-espresso" disabled={busy}>{busy ? 'Please wait…' : sentTo ? 'Verify' : 'Send code'}</button>
      {sentTo && (
        <>
          <button type="button" className="btn-soft" disabled={busy || wait > 0} onClick={() => void send(sentTo)}>
            {wait ? `Resend in ${wait}s` : 'Resend code'}
          </button>
          <button type="button" onClick={() => { setSentTo(''); setError(''); }}>Change number</button>
        </>
      )}
    </form>
  );
}