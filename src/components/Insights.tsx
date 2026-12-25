import { useBloom } from '../context/BloomContext';
import { addDays, toISODate } from '../lib/date';

const lastWeek = () => Array.from({ length: 7 }, (_, i) => toISODate(addDays(new Date(), i - 6)));

function Bars({ title, values, max }: { title: string; values: [string, number][]; max: number }) {
  return (
    <section className="bloom-card" aria-label={title}>
      <h2 className="bloom-card-title">{title}</h2>
      {values.map(([label, v]) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, marginTop: 6 }}>
          <span style={{ width: 72 }}>{label}</span>
          <div style={{ flex: 1, height: 8, borderRadius: 8, background: 'var(--bg-card-soft)' }}>
            <div style={{ width: `${Math.min(100, (v / max) * 100)}%`, height: 8, borderRadius: 8, background: 'var(--accent-sage)' }} />
          </div>
          <span className="tabular">{Math.round(v * 10) / 10}</span>
        </div>
      ))}
    </section>
  );
}

export function HabitAnalytics() {
  const { state, activeHabits } = useBloom();
  const values = lastWeek().map((d): [string, number] => [
    d.slice(5),
    activeHabits.filter((h) => (state.habitLogs[d]?.[h.id] || 0) >= h.target).length,
  ]);
  return <Bars title="Habits completed, last 7 days" values={values} max={Math.max(1, activeHabits.length)} />;
}

export function WellnessInsights() {
  const { state } = useBloom();
  const days = lastWeek();
  const slept = days.flatMap((d) => (state.sleepLogs[d] ? [state.sleepLogs[d].hours] : []));
  const average = slept.length ? (slept.reduce((a, b) => a + b, 0) / slept.length).toFixed(1) : '–';
  const moods = new Map<string, number>();
  state.moodEntries.forEach((m) => moods.set(m.mood, (moods.get(m.mood) || 0) + 1));
  return (
    <>
      <p>Average sleep (logged nights, last 7 days): <strong>{average} h</strong></p>
      <Bars title="Water, glasses per day" values={days.map((d) => [d.slice(5), state.waterLogs[d] || 0])} max={Math.max(1, state.profile.waterGoal)} />
      {moods.size > 0 && <Bars title="Mood distribution" values={[...moods]} max={state.moodEntries.length} />}
    </>
  );
}
