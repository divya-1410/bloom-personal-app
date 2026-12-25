import { useState } from 'react';
import { HabitsCard } from '../components/dashboard/HabitsCard';
import { HeroBanner } from '../components/dashboard/HeroBanner';
import { LibraryCard } from '../components/dashboard/LibraryCard';
import {
  BreatheCard,
  ConsistencyCard,
  DayHorizonCard,
  LifeBalanceCard,
  OrchardCard,
  PrioritiesCard,
} from '../components/dashboard/LowerWidgets';
import { SleepCard } from '../components/dashboard/SleepCard';
import { WaterCard } from '../components/dashboard/WaterCard';
import { useBloom } from '../context/BloomContext';
import type { PageRoute, SceneTime } from '../types/bloom';

interface TodayPageProps {
  onNavigate: (route: PageRoute) => void;
  onQuickAdd: (tab?: 'task' | 'habit' | 'book' | 'journal') => void;
}

export function TodayPage({ onNavigate, onQuickAdd }: TodayPageProps) {
  const { state, updateProfile } = useBloom();
  const [scene, setScene] = useState<SceneTime>(state.profile.defaultScene || 'morning');
  const w = state.profile.widgets;

  const handleSceneChange = (next: SceneTime) => {
    setScene(next);
    updateProfile({ defaultScene: next });
  };

  return (
    <div>
      <HeroBanner scene={scene} onSceneChange={handleSceneChange} />

      {/* Top Grid: Habits (2/3) + Drink Water (1/3) */}
      {(w.habits || w.water) && (
        <div
          className="dashboard-grid-main"
          style={!w.habits || !w.water ? { gridTemplateColumns: '1fr' } : undefined}
        >
          {w.habits && (
            <HabitsCard
              onAddHabit={() => onQuickAdd('habit')}
              onOpenHabitsPage={() => onNavigate('habits')}
            />
          )}
          {w.water && <WaterCard />}
        </div>
      )}

      {/* Middle Grid: Top Three Priorities + Day Horizon & Mood */}
      {(w.priorities || w.horizon) && (
        <div
          className="dashboard-grid-mid"
          style={!w.priorities || !w.horizon ? { gridTemplateColumns: '1fr' } : undefined}
        >
          {w.priorities && <PrioritiesCard />}
          {w.horizon && <DayHorizonCard onOpenPlanner={() => onNavigate('planner')} />}
        </div>
      )}

      {/* Library Shelf (2/3) + Twilight Sleep Arc (1/3) */}
      {(w.library || w.sleep) && (
        <div
          className="dashboard-grid-library"
          style={!w.library || !w.sleep ? { gridTemplateColumns: '1fr' } : undefined}
        >
          {w.library && (
            <LibraryCard
              onOpenReading={() => onNavigate('reading')}
              onAddBook={() => onQuickAdd('book')}
            />
          )}
          {w.sleep && <SleepCard />}
        </div>
      )}

      {/* Lower Grid: Orchard Tree + Breathe + Life Balance + 37-Week Consistency */}
      {(w.orchard || w.breathe || w.lifeBalance || w.consistency) && (
        <div
          className="dashboard-grid-lower"
          style={!w.orchard ? { gridTemplateColumns: '1fr' } : undefined}
        >
          {w.orchard && <OrchardCard />}
          <div className="dashboard-lower-right" style={!w.orchard ? { gridColumn: 'auto' } : undefined}>
            {(w.breathe || w.lifeBalance) && (
              <div
                className="dashboard-lower-top"
                style={!w.breathe || !w.lifeBalance ? { gridTemplateColumns: '1fr' } : undefined}
              >
                {w.breathe && <BreatheCard />}
                {w.lifeBalance && <LifeBalanceCard />}
              </div>
            )}
            {w.consistency && <ConsistencyCard />}
          </div>
        </div>
      )}
    </div>
  );
}
