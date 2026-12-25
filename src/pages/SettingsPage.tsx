import { toISODate } from '../lib/date';
import { useEffect, useState } from 'react';
import {
  Check,
  Cloud,
  CloudOff,
  Download,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Upload,
} from 'lucide-react';
import { useBloom } from '../context/BloomContext';
import { getSupabaseConfig } from '../lib/supabase';
import type { DashboardWidgets, SceneTime, ThemeWarmth } from '../types/bloom';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const WIDGET_LABELS: { key: keyof DashboardWidgets; label: string }[] = [
  { key: 'habits', label: 'Habits grid' },
  { key: 'water', label: 'Drink water glass' },
  { key: 'priorities', label: 'Top three priorities' },
  { key: 'horizon', label: 'Day horizon & mood' },
  { key: 'library', label: 'Walnut library shelf' },
  { key: 'sleep', label: 'Twilight sleep arc' },
  { key: 'orchard', label: 'Orchard blossom tree' },
  { key: 'breathe', label: 'Breathing petals' },
  { key: 'lifeBalance', label: 'Life balance rings' },
  { key: 'consistency', label: '37-week consistency' },
];

export function SettingsPage() {
  const {
    state,
    authUser,
    syncStatus,
    supabaseReady,
    updateProfile,
    toggleWidget,
    configureSupabase,
    clearSupabaseConfig,
    signInWithEmail,
    signUpWithEmail,
    signInWithMagicLink,
    signOut,
    resetPassword,
    syncNow,
    importStateJson,
    resetDemoData,
    pushToast,
  } = useBloom();

  const existingCfg = getSupabaseConfig();
  const [sbUrl, setSbUrl] = useState(existingCfg?.url || '');
  const [sbKey, setSbKey] = useState(existingCfg?.anonKey || '');
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'magic'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => (window as unknown as { bloomInstall?: BeforeInstallPromptEvent }).bloomInstall ?? null
  );

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authMode === 'signin') await signInWithEmail(email, password);
      else if (authMode === 'signup') await signUpWithEmail(email, password, '');
      else await signInWithMagicLink(email);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bloom-backup-${toISODate()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Exported JSON backup', 'success');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') importStateJson(reader.result);
    };
    reader.readAsText(file);
  };

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      pushToast('Bloom installed on your device!', 'success');
      setInstallPrompt(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Personalisation & Sync</div>
          <h1 className="page-title">Make Bloom yours</h1>
        </div>
        <span className="hero-pill" style={{ background: 'var(--bg-card)', color: 'var(--ink-primary)', border: '1px solid var(--border-strong)' }}>
          {syncStatus === 'synced' ? <Cloud size={14} color="#4d7854" /> : <CloudOff size={14} color="#8c7a6b" />}
          {syncStatus === 'synced'
            ? 'Cloud synced'
            : syncStatus === 'syncing'
              ? 'Syncing...'
              : syncStatus === 'error'
                ? 'Sync error'
                : 'Local mode'}
        </span>
      </div>

      <div className="two-col-grid" style={{ marginBottom: 18 }}>
        {/* Profile & Aesthetic */}
        <section className="bloom-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 className="bloom-card-title">Profile & theme</h2>
            <p className="bloom-card-subtitle">Personalise your sanctuary</p>
          </div>

          <div>
            <label className="field-label" htmlFor="set-name">Your name</label>
            <input
              id="set-name"
              className="field-input"
              value={state.profile.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
            />
          </div>

          <div>
            <span className="field-label">Canvas warmth</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {(
                [
                  { id: 'linen', label: 'Linen Classic', swatch: '#e5dfd7' },
                  { id: 'rose', label: 'Soft Rose', swatch: '#e8e0dc' },
                  { id: 'sage', label: 'Morning Sage', swatch: '#dfe3dc' },
                ] as { id: ThemeWarmth; label: string; swatch: string }[]
              ).map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => updateProfile({ themeWarmth: theme.id })}
                  style={{
                    padding: '10px 8px',
                    borderRadius: 12,
                    background: theme.swatch,
                    border: state.profile.themeWarmth === theme.id ? '2px solid var(--accent-espresso)' : '1px solid var(--border-strong)',
                    fontSize: 12.5,
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                >
                  {state.profile.themeWarmth === theme.id && <Check size={13} />}
                  {theme.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="set-scene">Default banner scene</label>
            <select
              id="set-scene"
              className="field-select"
              value={state.profile.defaultScene}
              onChange={(e) => updateProfile({ defaultScene: e.target.value as SceneTime })}
            >
              <option value="dawn">Dawn</option>
              <option value="morning">Morning</option>
              <option value="sunset">Sunset</option>
              <option value="night">Night</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label className="field-label" htmlFor="set-water-goal">Water goal (glasses)</label>
              <input id="set-water-goal" type="number" min={1} max={20} className="field-input tabular" value={state.profile.waterGoal} onChange={(e) => updateProfile({ waterGoal: Math.max(1, Number(e.target.value)) })} />
            </div>
            <div>
              <label className="field-label" htmlFor="set-sleep-goal">Sleep goal (hours)</label>
              <input id="set-sleep-goal" type="number" min={4} max={12} step={0.5} className="field-input tabular" value={state.profile.sleepGoal} onChange={(e) => updateProfile({ sleepGoal: Math.max(4, Number(e.target.value)) })} />
            </div>
            <div>
              <label className="field-label" htmlFor="set-step-goal">Step goal</label>
              <input id="set-step-goal" type="number" min={1000} step={500} className="field-input tabular" value={state.profile.stepGoal} onChange={(e) => updateProfile({ stepGoal: Math.max(1000, Number(e.target.value)) })} />
            </div>
            <div>
              <label className="field-label" htmlFor="set-book-goal">Annual reading goal</label>
              <input id="set-book-goal" type="number" min={1} max={200} className="field-input tabular" value={state.profile.readingGoal} onChange={(e) => updateProfile({ readingGoal: Math.max(1, Number(e.target.value)) })} />
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={state.profile.animationsEnabled}
              onChange={(e) => updateProfile({ animationsEnabled: e.target.checked })}
            />
            Enable gentle ambient animations (clouds, balloon, twinkle)
          </label>
        </section>

        {/* Dashboard Widgets */}
        <section className="bloom-card">
          <h2 className="bloom-card-title" style={{ marginBottom: 4 }}>Today layout</h2>
          <p className="bloom-card-subtitle" style={{ marginBottom: 14 }}>Choose which cards appear on your dashboard</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {WIDGET_LABELS.map((w) => {
              const on = state.profile.widgets[w.key];
              return (
                <button
                  key={w.key}
                  type="button"
                  onClick={() => toggleWidget(w.key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '10px 12px',
                    borderRadius: 12,
                    fontSize: 13,
                    fontWeight: 500,
                    background: on ? 'rgba(115,152,121,0.16)' : 'var(--bg-card-soft)',
                    border: on ? '1px solid rgba(115,152,121,0.38)' : '1px solid var(--border-hairline)',
                    color: on ? '#3a573f' : 'var(--ink-muted)',
                  }}
                >
                  <span>{w.label}</span>
                  <Check size={14} style={{ opacity: on ? 1 : 0.18 }} />
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Cloud Sync & Supabase Authentication */}
      <div className="two-col-grid">
        <section className="bloom-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 className="bloom-card-title">Cloud sync (Supabase)</h2>
            <p className="bloom-card-subtitle">
              Sync securely across your Windows laptop and Android phone with Row Level Security.
            </p>
          </div>

          {!supabaseReady ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!sbUrl.trim() || !sbKey.trim()) return;
                configureSupabase(sbUrl.trim(), sbKey.trim());
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              <div style={{ padding: '10px 12px', borderRadius: 12, background: 'rgba(167,140,109,0.14)', fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                Currently running in <strong>Local Mode</strong> — all changes save automatically in your browser. Connect your Supabase project below (or via <code>.env</code>) to enable cloud sync & accounts.
              </div>
              <div>
                <label className="field-label" htmlFor="sb-url">Supabase Project URL</label>
                <input id="sb-url" className="field-input" placeholder="https://xxxx.supabase.co" value={sbUrl} onChange={(e) => setSbUrl(e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="sb-key">Supabase Anon Public Key</label>
                <input id="sb-key" className="field-input" placeholder="eyJhbGciOi..." value={sbKey} onChange={(e) => setSbKey(e.target.value)} />
              </div>
              <button type="submit" className="btn-espresso" style={{ alignSelf: 'flex-start' }}>
                Connect Supabase
              </button>
            </form>
          ) : authUser ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ padding: '12px 14px', borderRadius: 14, background: 'rgba(115,152,121,0.14)', fontSize: 13 }}>
                Signed in as <strong>{authUser.email}</strong>
                {state.lastSyncedAt && (
                  <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                    Last synced: {new Date(state.lastSyncedAt).toLocaleString()}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn-espresso" onClick={() => void syncNow()}>
                  <RefreshCw size={14} /> Sync now
                </button>
                <button type="button" className="btn-soft" onClick={() => void signOut()}>Sign out</button>
                <button type="button" className="btn-soft" onClick={clearSupabaseConfig}>Disconnect</button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="segmented" style={{ alignSelf: 'flex-start' }}>
                <button type="button" className={`segmented-btn ${authMode === 'signin' ? 'active' : ''}`} onClick={() => setAuthMode('signin')}>Sign in</button>
                <button type="button" className={`segmented-btn ${authMode === 'signup' ? 'active' : ''}`} onClick={() => setAuthMode('signup')}>Create account</button>
                <button type="button" className={`segmented-btn ${authMode === 'magic' ? 'active' : ''}`} onClick={() => setAuthMode('magic')}>Magic link</button>
              </div>
              {authMode === 'signin' && (
                <button type="button" className="btn-soft" onClick={() => {
                  if (!email) return setAuthError('Enter your email first.');
                  resetPassword(email).catch((e) => setAuthError(e.message));
                }}>Forgot password?</button>
              )}
              <div>
                <label className="field-label">Email</label>
                <input type="email" className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              {authMode !== 'magic' && (
                <div>
                  <label className="field-label">Password</label>
                  <input type="password" className="field-input" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
                </div>
              )}
              {authError && <div style={{ color: '#8b362d', fontSize: 12.5 }}>{authError}</div>}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="submit" className="btn-espresso" disabled={authBusy}>
                  {authBusy ? 'Working...' : authMode === 'signin' ? 'Sign in' : authMode === 'signup' ? 'Sign up' : 'Send magic link'}
                </button>
                <button type="button" className="btn-soft" onClick={clearSupabaseConfig}>Use local mode</button>
              </div>
            </form>
          )}
        </section>

        {/* Data Backup & PWA Install */}
        <section className="bloom-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 className="bloom-card-title">Backup & install</h2>
            <p className="bloom-card-subtitle">Portable data & app installation</p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn-soft" onClick={handleExport}>
              <Download size={14} /> Export JSON
            </button>
            <label className="btn-soft" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> Import JSON
              <input type="file" accept="application/json" onChange={handleImport} style={{ display: 'none' }} />
            </label>
            <button type="button" className="btn-danger-soft" onClick={resetDemoData}>
              <RotateCcw size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />
              Reset sample data
            </button>
          </div>

          <div style={{ padding: 14, borderRadius: 14, background: 'var(--bg-card-soft)', border: '1px solid var(--border-hairline)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: 13.5, marginBottom: 4 }}>
              <Smartphone size={16} color="var(--accent-espresso)" />
              Install Bloom as an app
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: '0 0 10px' }}>
              Add Bloom to your Windows desktop (Edge/Chrome → Install icon in address bar) or Android home screen (Chrome → Add to Home screen).
            </p>
            <button type="button" className="btn-soft" onClick={() => {
              if (!('Notification' in window)) return pushToast('Notifications are not supported here', 'error');
              void Notification.requestPermission().then((p) =>
                pushToast(p === 'granted' ? 'Reminders on while Bloom is open' : 'Notifications not allowed', 'info'));
            }}>
              Enable reminders
            </button>
            {installPrompt && (
              <button type="button" className="btn-espresso" onClick={() => void handleInstall()}>
                Install Bloom now
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
