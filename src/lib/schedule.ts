import type { BloomState, PlannerTask } from '../types/bloom';

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const shift = (iso: string, n: number) => new Date(at(iso).getTime() + n * 864e5).toISOString().slice(0, 10);

export function occursOn(task: PlannerTask, iso: string): boolean {
  if (task.date === iso) return true;
  if (task.recurrence === 'none' || iso < task.date) return false;
  const d = at(iso), origin = at(task.date);
  if (task.recurrence === 'daily') return true;
  if (task.recurrence === 'weekdays') return d.getUTCDay() % 6 !== 0;
  if (task.recurrence === 'weekly') return d.getUTCDay() === origin.getUTCDay();
  // Monthly: the 31st falls on the last day of shorter months.
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  return d.getUTCDate() === Math.min(origin.getUTCDate(), last);
}

export const doneOn = (task: PlannerTask, iso: string) =>
  task.recurrence === 'none' ? task.completed : (task.completedDates || []).includes(iso);

/**
 * Resets streaks for missed due days. One freeze covers one missed day for all habits.
 * Weekly habits are judged when their Monday–Sunday week ends.
 */
export function rollover(state: BloomState, today: string): BloomState {
  if (state.streakCheckedDate === today) return state;
  let habits = state.habits;
  let freezes = state.profile.streakFreezes;
  let day = state.streakCheckedDate ?? shift(today, -1);
  for (; day < today; day = shift(day, 1)) {
    const weekday = at(day).getUTCDay();
    const missed = habits.filter((h) => {
      if (h.archived || !h.streak) return false;
      const met = (iso: string) => (state.habitLogs[iso]?.[h.id] || 0) >= h.target;
      if (h.frequency === 'weekly') {
        return weekday === 0 && ![0, 1, 2, 3, 4, 5, 6].some((n) => met(shift(day, -n)));
      }
      if (h.frequency === 'weekdays' && weekday % 6 === 0) return false;
      return !met(day);
    });
    if (!missed.length) continue;
    if (freezes > 0) freezes--;
    else habits = habits.map((h) => (missed.includes(h) ? { ...h, streak: 0 } : h));
  }
  return { ...state, habits, profile: { ...state.profile, streakFreezes: freezes }, streakCheckedDate: today };
}
