import { LoginGate } from './components/LoginPage';
import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { QuickAddModal } from './components/QuickAddModal';
import { BloomProvider } from './context/BloomContext';
import { GoalsPage } from './pages/GoalsPage';
import { HabitsPage } from './pages/HabitsPage';
import { JournalPage } from './pages/JournalPage';
import { PlannerPage } from './pages/PlannerPage';
import { ReadingNookPage } from './pages/ReadingNookPage';
import { SettingsPage } from './pages/SettingsPage';
import { TodayPage } from './pages/TodayPage';
import { WellnessPage } from './pages/WellnessPage';
import { useHashRoute, useReminders } from './lib/useAppEffects';

function BloomRouter() {
  const [route, setRoute] = useHashRoute();
  useReminders();
  useEffect(() => { document.documentElement.dataset.page = route; }, [route]);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddTab, setQuickAddTab] = useState<'task' | 'habit' | 'book' | 'journal'>('task');

  const openQuickAdd = (tab: 'task' | 'habit' | 'book' | 'journal' = 'task') => {
    setQuickAddTab(tab);
    setQuickAddOpen(true);
  };

  return (
    <LoginGate>
    <AppShell route={route} onNavigate={setRoute} onQuickAdd={() => openQuickAdd('task')}>
      {route === 'today' && <TodayPage onNavigate={setRoute} onQuickAdd={openQuickAdd} />}
      {route === 'planner' && <PlannerPage />}
      {route === 'habits' && <HabitsPage />}
      {route === 'goals' && <GoalsPage />}
      {route === 'reading' && <ReadingNookPage />}
      {route === 'wellness' && <WellnessPage />}
      {route === 'journal' && <JournalPage />}
      {route === 'settings' && <SettingsPage />}

      {quickAddOpen && (
        <QuickAddModal
          open={quickAddOpen}
          initialTab={quickAddTab}
          onClose={() => setQuickAddOpen(false)}
        />
      )}
    </AppShell>
    </LoginGate>
  );
}

export function App() {
  return (
    <BloomProvider>
      <BloomRouter />
    </BloomProvider>
  );
}

export default App;