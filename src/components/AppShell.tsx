import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  Droplets,
  Flower2,
  Heart,
  Home,
  MoreHorizontal,
  NotebookPen,
  Plus,
  Settings,
  Target,
  X,
} from 'lucide-react';
import { useBloom } from '../context/BloomContext';
import type { PageRoute } from '../types/bloom';

interface AppShellProps {
  route: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onQuickAdd: () => void;
  children: React.ReactNode;
}

const PRIMARY_NAV: { id: PageRoute; label: string; icon: typeof Home }[] = [
  { id: 'today', label: 'Today', icon: Home },
  { id: 'planner', label: 'Planner', icon: Calendar },
  { id: 'habits', label: 'Habits', icon: Target },
  { id: 'journal', label: 'Journal', icon: NotebookPen },
  { id: 'reading', label: 'Reading Nook', icon: BookOpen },
  { id: 'wellness', label: 'Wellness', icon: Heart },
  { id: 'goals', label: 'Goals', icon: Flower2 },
];

export function AppShell({ route, onNavigate, onQuickAdd, children }: AppShellProps) {
  const { level, levelProgress, toasts, syncStatus, todayWater, state, addWater, pushToast } = useBloom();
  const [moreOpen, setMoreOpen] = useState(false);

  const ringRadius = 15;
  const ringCirc = 2 * Math.PI * ringRadius;
  const dashOffset = ringCirc * (1 - levelProgress);

  const handleNav = (id: PageRoute) => {
    onNavigate(id);
    setMoreOpen(false);
    window.scrollTo(0, 0);
  };

  return (
    <div className="bloom-shell">
      {/* Slim Vertical Desktop Sidebar */}
      <aside className="bloom-sidebar" aria-label="Main navigation">
        <button
          id="nav-brand-btn"
          className="sidebar-brand"
          onClick={() => handleNav('today')}
          title="Bloom Home"
          aria-label="Bloom Home"
        >
          <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <circle cx="16" cy="9" r="5" fill="#d5aea2" />
            <circle cx="22.6" cy="13.8" r="5" fill="#b4b0d1" />
            <circle cx="20.1" cy="21.6" r="5" fill="#aec5b0" />
            <circle cx="11.9" cy="21.6" r="5" fill="#cfc0aa" />
            <circle cx="9.4" cy="13.8" r="5" fill="#a6c0d3" />
            <circle cx="16" cy="16" r="3.4" fill="#78533d" />
          </svg>
        </button>

        <button
          id="sidebar-quick-add"
          className="sidebar-add-btn"
          onClick={onQuickAdd}
          title="Quick add"
          aria-label="Quick add item"
        >
          <Plus size={18} strokeWidth={2.2} />
        </button>

        <nav className="sidebar-nav">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                className={`sidebar-icon-btn ${active ? 'active' : ''}`}
                onClick={() => handleNav(item.id)}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={18} strokeWidth={active ? 2.1 : 1.7} />
                <span className="nav-tooltip">{item.label}</span>
              </button>
            );
          })}

          <button
            id="nav-quick-water"
            className="sidebar-icon-btn"
            onClick={() => {
              addWater(1);
              pushToast(`Poured glass ${Math.min(20, todayWater + 1)} of ${state.profile.waterGoal}`, 'success');
            }}
            aria-label="Pour water glass"
          >
            <Droplets size={17} strokeWidth={1.7} />
            <span className="nav-tooltip">Pour water ({todayWater}/{state.profile.waterGoal})</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <button
            id="nav-settings"
            className={`sidebar-icon-btn ${route === 'settings' ? 'active' : ''}`}
            onClick={() => handleNav('settings')}
            aria-label="Settings and personalisation"
          >
            <Settings size={18} strokeWidth={1.7} />
            <span className="nav-tooltip">Settings · {syncStatus === 'synced' ? 'Cloud synced' : 'Local'}</span>
          </button>

          <button
            className="xp-ring-badge"
            onClick={() => handleNav('settings')}
            title={`Level ${level} · ${Math.round(levelProgress * 100)}% to next level`}
            aria-label={`Bloom Level ${level}`}
          >
            <svg width="38" height="38" viewBox="0 0 38 38" style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
              <circle cx="19" cy="19" r={ringRadius} fill="none" stroke="rgba(120,83,61,0.16)" strokeWidth="2.6" />
              <circle
                cx="19"
                cy="19"
                r={ringRadius}
                fill="none"
                stroke="#78533d"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
              />
            </svg>
            <span className="tabular">{level}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="bloom-main">{children}</main>

      {/* Mobile Bottom Navigation */}
      <nav className="bloom-bottom-nav" aria-label="Mobile navigation">
        <button
          className={`bottom-nav-btn ${route === 'today' ? 'active' : ''}`}
          onClick={() => handleNav('today')}
        >
          <Home size={19} />
          <span>Today</span>
        </button>
        <button
          className={`bottom-nav-btn ${route === 'planner' ? 'active' : ''}`}
          onClick={() => handleNav('planner')}
        >
          <Calendar size={19} />
          <span>Planner</span>
        </button>
        <button
          className="bottom-nav-btn"
          onClick={onQuickAdd}
          aria-label="Quick add"
          style={{
            background: 'var(--accent-espresso)',
            color: '#f7f2eb',
            borderRadius: '50%',
            width: 44,
            height: 44,
            minWidth: 44,
            padding: 0,
            boxShadow: '0 4px 14px rgba(100,67,48,0.32)',
          }}
        >
          <Plus size={20} />
        </button>
        <button
          className={`bottom-nav-btn ${route === 'habits' ? 'active' : ''}`}
          onClick={() => handleNav('habits')}
        >
          <Target size={19} />
          <span>Habits</span>
        </button>
        <button
          className={`bottom-nav-btn ${['reading', 'wellness', 'journal', 'goals', 'settings'].includes(route) || moreOpen ? 'active' : ''}`}
          onClick={() => setMoreOpen((v) => !v)}
        >
          {moreOpen ? <X size={19} /> : <MoreHorizontal size={19} />}
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {moreOpen && (
        <>
          <div
            onClick={() => setMoreOpen(false)}
            style={{ position: 'fixed', inset: 0, zIndex: 85, background: 'rgba(38,29,23,0.22)' }}
          />
          <div className="mobile-more-sheet" role="dialog" aria-label="More pages">
            <div className="mobile-more-grid">
              {[
                { id: 'reading' as PageRoute, label: 'Reading Nook', icon: BookOpen },
                { id: 'wellness' as PageRoute, label: 'Wellness', icon: Heart },
                { id: 'journal' as PageRoute, label: 'Journal', icon: NotebookPen },
                { id: 'goals' as PageRoute, label: 'Goals', icon: Flower2 },
                { id: 'settings' as PageRoute, label: 'Settings', icon: Settings },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className={`mobile-more-item ${route === item.id ? 'active' : ''}`}
                    onClick={() => handleNav(item.id)}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              <button
                className="mobile-more-item"
                onClick={() => {
                  addWater(1);
                  setMoreOpen(false);
                  pushToast('Poured a glass of water', 'success');
                }}
              >
                <Droplets size={17} />
                <span>+1 Water ({todayWater})</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Toast Notifications */}
      <div className="toast-stack" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast-item ${toast.tone}`}>
            {toast.text}
          </div>
        ))}
      </div>
    </div>
  );
}
