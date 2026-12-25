import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createSeedState } from '../data/seed';
import { generateId, toISODate } from '../lib/date';
import {
  getSupabaseClient,
  isSupabaseConfigured,
  saveRuntimeSupabaseConfig,
} from '../lib/supabase';
import { rollover } from '../lib/schedule';
import { useCloudSync } from './useCloudSync';
import type {
  AuthUser,
  BloomState,
  Book,
  DashboardWidgets,
  Goal,
  Habit,
  JournalEntry,
  MoodEntry,
  MoodType,
  PlannerTask,
  ReadingQuote,
  SelfCareItem,
  SleepLog,
  SyncStatus,
  UserProfile,
  VisionCard,
} from '../types/bloom';

const STORAGE_KEY = 'bloom_app_state_v1';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface BloomContextValue {
  state: BloomState;
  todayIso: string;
  authUser: AuthUser | null;
  syncStatus: SyncStatus;
  supabaseReady: boolean;
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;

  // Derived metrics
  completedHabitsCount: number;
  activeHabits: Habit[];
  streakDays: number;
  level: number;
  levelProgress: number; // 0..1
  lifeBalance: { body: number; mind: number; life: number; overall: number };
  finishedBooksThisYear: number;
  todayWater: number;
  todaySleep: SleepLog;
  todayMood: MoodEntry | null;

  // Actions — Habits
  incrementHabit: (habitId: string, delta?: number) => { completedNow: boolean; xpEarned: number };
  toggleHabit: (habitId: string, dateIso?: string) => void;
  setHabitLogValue: (habitId: string, value: number, dateIso?: string) => void;
  addHabit: (habit: Omit<Habit, 'id' | 'streak' | 'createdAt'>) => void;
  updateHabit: (habitId: string, patch: Partial<Habit>) => void;
  deleteHabit: (habitId: string) => void;

  // Actions — Water & Sleep & Wellness
  setWater: (glasses: number, dateIso?: string) => void;
  addWater: (delta?: number) => void;
  setSleepHours: (hours: number, dateIso?: string) => void;
  updateSleepLog: (log: SleepLog) => void;
  addMoodEntry: (mood: MoodType, note: string, dateIso?: string) => void;
  deleteMoodEntry: (id: string) => void;
  updateWellnessDay: (dateIso: string, patch: Partial<BloomState['wellnessDays'][string]>) => void;
  toggleSelfCare: (itemId: string, dateIso?: string) => void;
  addSelfCareItem: (label: string, period: SelfCareItem['period']) => void;
  deleteSelfCareItem: (itemId: string) => void;
  logBreathingSession: (minutes: number) => void;

  // Actions — Tasks & Planner
  addTask: (task: Omit<PlannerTask, 'id' | 'completed'>) => void;
  updateTask: (taskId: string, patch: Partial<PlannerTask>) => void;
  toggleTaskComplete: (taskId: string, dateIso?: string) => void;
  deleteTask: (taskId: string) => void;

  // Actions — Reading Nook
  addBook: (book: Omit<Book, 'id' | 'addedAt'>) => void;
  updateBook: (bookId: string, patch: Partial<Book>) => void;
  deleteBook: (bookId: string) => void;
  addQuote: (quote: Omit<ReadingQuote, 'id' | 'savedAt'>) => void;
  deleteQuote: (quoteId: string) => void;

  // Actions — Goals & Vision
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoal: (goalId: string, patch: Partial<Goal>) => void;
  deleteGoal: (goalId: string) => void;
  toggleGoalMilestone: (goalId: string, milestoneId: string) => void;
  addGoalMilestone: (goalId: string, title: string) => void;
  addVisionCard: (card: Omit<VisionCard, 'id'>) => void;
  deleteVisionCard: (id: string) => void;

  // Actions — Journal
  saveJournalEntry: (entry: Omit<JournalEntry, 'id' | 'updatedAt'> & { id?: string }) => void;
  deleteJournalEntry: (entryId: string) => void;

  // Actions — Profile & Preferences
  updateProfile: (patch: Partial<UserProfile>) => void;
  toggleWidget: (key: keyof DashboardWidgets) => void;
  importStateJson: (raw: string) => boolean;
  resetDemoData: () => void;

  // Actions — Auth & Cloud Sync
  configureSupabase: (url: string, anonKey: string) => void;
  clearSupabaseConfig: () => void;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, name: string) => Promise<void>;
  signInWithMagicLink: (email: string) => Promise<void>;
  editState: (updater: (prev: BloomState) => BloomState) => void;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  syncNow: () => Promise<void>;
}

const BloomContext = createContext<BloomContextValue | null>(null);

function loadInitialState(): BloomState {
  const todayIso = toISODate();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BloomState;
      if (parsed && parsed.profile && Array.isArray(parsed.habits)) {
        if (parsed.xpDate !== todayIso) {
          parsed.xpToday = 0;
          parsed.xpDate = todayIso;
        }
        return parsed;
      }
    }
  } catch {
    // Fallback to rich seed state
  }
  return createSeedState();
}

export function BloomProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<BloomState>(() => loadInitialState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [configVersion, setConfigVersion] = useState(0);

  const todayIso = toISODate();
  const supabaseReady = useMemo(() => isSupabaseConfigured(), [configVersion]);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  // Apply theme warmth & motion preference to root element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme-warmth', state.profile.themeWarmth || 'linen');
    document.body.classList.toggle('reduce-motion', !state.profile.animationsEnabled);
  }, [state.profile.themeWarmth, state.profile.animationsEnabled]);

  // Helper to update state and stamp updatedAt + today consistency intensity
  const mutateState = useCallback((updater: (prev: BloomState) => BloomState) => {
    setState((prev) => {
      const next = updater(rollover(prev, todayIso));
      const active = next.habits.filter((h) => !h.archived);
      const logs = next.habitLogs[todayIso] || {};
      const done = active.filter((h) => (logs[h.id] || 0) >= h.target).length;
      const ratio = active.length > 0 ? Math.min(1, done / active.length) : 0;
      return {
        ...next,
        consistencyHistory: {
          ...next.consistencyHistory,
          [todayIso]: Math.max(ratio, next.waterLogs[todayIso] ? 0.18 : 0),
        },
        updatedAt: new Date().toISOString(),
      };
    });
  }, [todayIso]);

  const { authUser, syncStatus, signOut, syncNow } = useCloudSync(state, setState, loadInitialState, pushToast, configVersion);

  // Derived Metrics
  const activeHabits = useMemo(() => rollover(state, todayIso).habits.filter((h) => !h.archived), [state, todayIso]);

  const completedHabitsCount = useMemo(() => {
    const logs = state.habitLogs[todayIso] || {};
    return activeHabits.filter((h) => (logs[h.id] || 0) >= h.target).length;
  }, [activeHabits, state.habitLogs, todayIso]);

  const streakDays = useMemo(() => {
    // Count consecutive days with activity in consistencyHistory (seeded at ~47 days)
    let count = 0;
    const now = new Date();
    for (let i = 1; i <= 365; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const iso = toISODate(d);
      if ((state.consistencyHistory[iso] || 0) >= 0.25) {
        count++;
      } else {
        break;
      }
    }
    if ((state.consistencyHistory[todayIso] || 0) >= 0.25) count++;
    return Math.max(count, 1);
  }, [state.consistencyHistory, todayIso]);

  const level = Math.floor(state.xpTotal / 300) + 1;
  const levelProgress = (state.xpTotal % 300) / 300;

  const lifeBalance = useMemo(() => {
    const logs = state.habitLogs[todayIso] || {};
    const calcCat = (cat: 'body' | 'mind' | 'life') => {
      const list = activeHabits.filter((h) => h.category === cat);
      if (list.length === 0) return 0;
      const sum = list.reduce((acc, h) => acc + Math.min(1, (logs[h.id] || 0) / Math.max(1, h.target)), 0);
      return Math.round((sum / list.length) * 100);
    };
    const body = calcCat('body');
    const mind = calcCat('mind');
    const life = calcCat('life');
    const overall = Math.round((body + mind + life) / 3);
    return { body, mind, life, overall };
  }, [activeHabits, state.habitLogs, todayIso]);

  const finishedBooksThisYear = useMemo(
    () => state.books.filter((b) => b.status === 'completed').length,
    [state.books]
  );

  const todayWater = state.waterLogs[todayIso] ?? 0;

  const todaySleep: SleepLog = useMemo(
    () =>
      state.sleepLogs[todayIso] || {
        date: todayIso,
        hours: state.profile.sleepGoal,
        bedtime: '22:45',
        wakeTime: '06:45',
        quality: 4,
      },
    [state.sleepLogs, todayIso, state.profile.sleepGoal]
  );

  const todayMood = useMemo(() => {
    const entries = state.moodEntries.filter((m) => m.date === todayIso);
    return entries.length > 0 ? entries[entries.length - 1] : null;
  }, [state.moodEntries, todayIso]);

  // --- HABIT ACTIONS ---
  const incrementHabit = useCallback(
    (habitId: string, delta?: number) => {
      let completedNow = false;
      let xpEarned = 0;

      mutateState((prev) => {
        const habit = prev.habits.find((h) => h.id === habitId);
        if (!habit) return prev;

        const dayLogs = { ...(prev.habitLogs[todayIso] || {}) };
        const current = dayLogs[habitId] || 0;
        const step = delta ?? habit.step;
        let nextVal = current + step;

        // If binary habit already completed, toggle back to 0 cleanly
        if (habit.target === 1 && delta === undefined && current >= 1) {
          nextVal = 0;
        } else {
          nextVal = Math.max(0, Math.min(habit.target, nextVal));
        }

        const wasDone = current >= habit.target;
        const isDone = nextVal >= habit.target;
        dayLogs[habitId] = nextVal;

        if (!wasDone && isDone) {
          completedNow = true;
          xpEarned = habit.xpReward;
        }

        // Keep linked goal counters in sync automatically
        const nextGoals =
          !wasDone && isDone
            ? prev.goals.map((g) => {
                if (g.linkedHabitId === habitId && g.kind === 'counter') {
                  const inc = habit.unit === 'm' ? Number((habit.target / 60).toFixed(1)) : 1;
                  return { ...g, current: Math.min(g.target, Number((g.current + inc).toFixed(1))) };
                }
                return g;
              })
            : prev.goals;

        // Sync water habit <-> water widget
        const nextWaterLogs =
          habitId === 'h_water' ? { ...prev.waterLogs, [todayIso]: nextVal } : prev.waterLogs;

        return {
          ...prev,
          habits: prev.habits.map((h) => {
            if (h.id !== habitId) return h;
            if (!wasDone && isDone) return { ...h, streak: h.streak + 1 };
            if (wasDone && !isDone) return { ...h, streak: Math.max(0, h.streak - 1) };
            return h;
          }),
          habitLogs: { ...prev.habitLogs, [todayIso]: dayLogs },
          waterLogs: nextWaterLogs,
          goals: nextGoals,
          xpTotal: Math.max(0, prev.xpTotal + xpEarned - (wasDone && !isDone ? habit.xpReward : 0)),
          xpToday: Math.max(0, prev.xpToday + xpEarned - (wasDone && !isDone ? habit.xpReward : 0)),
          xpDate: todayIso,
        };
      });

      return { completedNow, xpEarned };
    },
    [mutateState, todayIso]
  );

  const toggleHabit = useCallback(
    (habitId: string, dateIso: string = todayIso) => {
      mutateState((prev) => {
        const habit = prev.habits.find((h) => h.id === habitId);
        if (!habit) return prev;
        const dayLogs = { ...(prev.habitLogs[dateIso] || {}) };
        const isDone = (dayLogs[habitId] || 0) >= habit.target;
        dayLogs[habitId] = isDone ? 0 : habit.target;
        return {
          ...prev,
          habitLogs: { ...prev.habitLogs, [dateIso]: dayLogs },
          waterLogs: habitId === 'h_water' && dateIso === todayIso ? { ...prev.waterLogs, [todayIso]: dayLogs[habitId] } : prev.waterLogs,
          xpTotal: dateIso === todayIso ? Math.max(0, prev.xpTotal + (isDone ? -habit.xpReward : habit.xpReward)) : prev.xpTotal,
          xpToday: dateIso === todayIso ? Math.max(0, prev.xpToday + (isDone ? -habit.xpReward : habit.xpReward)) : prev.xpToday,
        };
      });
    },
    [mutateState, todayIso]
  );

  const setHabitLogValue = useCallback(
    (habitId: string, value: number, dateIso: string = todayIso) => {
      mutateState((prev) => {
        const dayLogs = { ...(prev.habitLogs[dateIso] || {}), [habitId]: Math.max(0, value) };
        return {
          ...prev,
          habitLogs: { ...prev.habitLogs, [dateIso]: dayLogs },
        };
      });
    },
    [mutateState, todayIso]
  );

  const addHabit = useCallback(
    (habit: Omit<Habit, 'id' | 'streak' | 'createdAt'>) => {
      const nextHabit: Habit = {
        ...habit,
        id: generateId('h'),
        streak: 0,
        createdAt: todayIso,
      };
      mutateState((prev) => ({ ...prev, habits: [...prev.habits, nextHabit] }));
      pushToast(`Added habit "${habit.name}"`, 'success');
    },
    [mutateState, pushToast, todayIso]
  );

  const updateHabit = useCallback(
    (habitId: string, patch: Partial<Habit>) => {
      mutateState((prev) => ({
        ...prev,
        habits: prev.habits.map((h) => (h.id === habitId ? { ...h, ...patch } : h)),
      }));
      pushToast('Habit updated', 'success');
    },
    [mutateState, pushToast]
  );

  const deleteHabit = useCallback(
    (habitId: string) => {
      mutateState((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== habitId),
      }));
      pushToast('Habit removed', 'info');
    },
    [mutateState, pushToast]
  );

  // --- WATER, SLEEP, MOOD, WELLNESS ---
  const setWater = useCallback(
    (glasses: number, dateIso: string = todayIso) => {
      const clamped = Math.max(0, Math.min(20, glasses));
      mutateState((prev) => {
        const prevVal = prev.waterLogs[dateIso] || 0;
        const delta = clamped - prevVal;
        const dayLogs = { ...(prev.habitLogs[dateIso] || {}), h_water: clamped };
        return {
          ...prev,
          waterLogs: { ...prev.waterLogs, [dateIso]: clamped },
          habitLogs: { ...prev.habitLogs, [dateIso]: dayLogs },
          xpTotal: delta > 0 && dateIso === todayIso ? prev.xpTotal + 2 : prev.xpTotal,
          xpToday: delta > 0 && dateIso === todayIso ? prev.xpToday + 2 : prev.xpToday,
        };
      });
    },
    [mutateState, todayIso]
  );

  const addWater = useCallback(
    (delta = 1) => {
      setWater((state.waterLogs[todayIso] || 0) + delta, todayIso);
    },
    [setWater, state.waterLogs, todayIso]
  );

  const setSleepHours = useCallback(
    (hours: number, dateIso: string = todayIso) => {
      const rounded = Math.max(3, Math.min(12, Math.round(hours * 2) / 2));
      mutateState((prev) => {
        const existing = prev.sleepLogs[dateIso] || {
          date: dateIso,
          hours: rounded,
          bedtime: '22:45',
          wakeTime: '06:45',
          quality: 4,
        };
        const dayLogs = { ...(prev.habitLogs[dateIso] || {}), h_sleep: rounded };
        return {
          ...prev,
          sleepLogs: { ...prev.sleepLogs, [dateIso]: { ...existing, hours: rounded } },
          habitLogs: { ...prev.habitLogs, [dateIso]: dayLogs },
        };
      });
    },
    [mutateState, todayIso]
  );

  const updateSleepLog = useCallback(
    (log: SleepLog) => {
      mutateState((prev) => ({
        ...prev,
        sleepLogs: { ...prev.sleepLogs, [log.date]: log },
        habitLogs: {
          ...prev.habitLogs,
          [log.date]: { ...(prev.habitLogs[log.date] || {}), h_sleep: log.hours },
        },
      }));
      pushToast('Sleep log saved', 'success');
    },
    [mutateState, pushToast]
  );

  const addMoodEntry = useCallback(
    (mood: MoodType, note: string, dateIso: string = todayIso) => {
      const entry: MoodEntry = {
        id: generateId('m'),
        date: dateIso,
        mood,
        note: note.trim(),
        createdAt: new Date().toISOString(),
      };
      mutateState((prev) => ({
        ...prev,
        moodEntries: [...prev.moodEntries, entry],
        xpTotal: prev.xpTotal + 5,
        xpToday: prev.xpToday + 5,
      }));
      pushToast('Mood check-in saved', 'success');
    },
    [mutateState, pushToast, todayIso]
  );

  const deleteMoodEntry = useCallback(
    (id: string) => {
      mutateState((prev) => ({
        ...prev,
        moodEntries: prev.moodEntries.filter((m) => m.id !== id),
      }));
    },
    [mutateState]
  );

  const updateWellnessDay = useCallback(
    (dateIso: string, patch: Partial<BloomState['wellnessDays'][string]>) => {
      mutateState((prev) => {
        const cur = prev.wellnessDays[dateIso] || {
          steps: 0,
          movementMinutes: 0,
          waterGlasses: prev.waterLogs[dateIso] || 0,
          breathingMinutes: 0,
        };
        const updated = { ...cur, ...patch };
        const dayLogs = { ...(prev.habitLogs[dateIso] || {}) };
        if (patch.steps !== undefined) dayLogs.h_steps = patch.steps;
        return {
          ...prev,
          wellnessDays: { ...prev.wellnessDays, [dateIso]: updated },
          habitLogs: { ...prev.habitLogs, [dateIso]: dayLogs },
        };
      });
    },
    [mutateState]
  );

  const toggleSelfCare = useCallback(
    (itemId: string, dateIso: string = todayIso) => {
      mutateState((prev) => ({
        ...prev,
        selfCare: prev.selfCare.map((item) => {
          if (item.id !== itemId) return item;
          const has = item.completedDates.includes(dateIso);
          return {
            ...item,
            completedDates: has
              ? item.completedDates.filter((d) => d !== dateIso)
              : [...item.completedDates, dateIso],
          };
        }),
      }));
    },
    [mutateState, todayIso]
  );

  const addSelfCareItem = useCallback(
    (label: string, period: SelfCareItem['period']) => {
      mutateState((prev) => ({
        ...prev,
        selfCare: [...prev.selfCare, { id: generateId('sc'), label, period, completedDates: [] }],
      }));
      pushToast('Self-care ritual added', 'success');
    },
    [mutateState, pushToast]
  );

  const deleteSelfCareItem = useCallback(
    (itemId: string) => {
      mutateState((prev) => ({
        ...prev,
        selfCare: prev.selfCare.filter((s) => s.id !== itemId),
      }));
    },
    [mutateState]
  );

  const logBreathingSession = useCallback(
    (minutes: number) => {
      mutateState((prev) => {
        const cur = prev.wellnessDays[todayIso] || {
          steps: 0,
          movementMinutes: 0,
          waterGlasses: prev.waterLogs[todayIso] || 0,
          breathingMinutes: 0,
        };
        return {
          ...prev,
          wellnessDays: {
            ...prev.wellnessDays,
            [todayIso]: { ...cur, breathingMinutes: cur.breathingMinutes + minutes },
          },
          xpTotal: prev.xpTotal + minutes * 5,
          xpToday: prev.xpToday + minutes * 5,
        };
      });
      pushToast(`Breathing complete · +${minutes * 5} XP`, 'success');
    },
    [mutateState, pushToast, todayIso]
  );

  // --- PLANNER / TASKS ---
  const addTask = useCallback(
    (task: Omit<PlannerTask, 'id' | 'completed'>) => {
      mutateState((prev) => ({
        ...prev,
        tasks: [...prev.tasks, { ...task, id: generateId('t'), completed: false }],
      }));
      pushToast(`Added "${task.title}"`, 'success');
    },
    [mutateState, pushToast]
  );

  const updateTask = useCallback(
    (taskId: string, patch: Partial<PlannerTask>) => {
      mutateState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)),
      }));
    },
    [mutateState]
  );

  const toggleTaskComplete = useCallback(
    (taskId: string, dateIso: string = todayIso) => {
      mutateState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          if (t.recurrence !== 'none') {
            const set = new Set(t.completedDates || []);
            if (set.has(dateIso)) set.delete(dateIso);
            else set.add(dateIso);
            return { ...t, completedDates: Array.from(set), completed: dateIso === t.date ? !t.completed : t.completed };
          }
          return { ...t, completed: !t.completed };
        }),
      }));
    },
    [mutateState, todayIso]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      mutateState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      }));
      pushToast('Task deleted', 'info');
    },
    [mutateState, pushToast]
  );

  // --- READING NOOK ---
  const addBook = useCallback(
    (book: Omit<Book, 'id' | 'addedAt'>) => {
      const next: Book = { ...book, id: generateId('b'), addedAt: todayIso };
      mutateState((prev) => ({ ...prev, books: [next, ...prev.books] }));
      pushToast(`Added "${book.title}" to your library`, 'success');
    },
    [mutateState, pushToast, todayIso]
  );

  const updateBook = useCallback(
    (bookId: string, patch: Partial<Book>) => {
      mutateState((prev) => {
        const nextBooks = prev.books.map((b) => {
          if (b.id !== bookId) return b;
          const merged = { ...b, ...patch };
          if (merged.currentPage >= merged.totalPages && merged.totalPages > 0 && merged.status === 'reading') {
            merged.status = 'completed';
            merged.currentPage = merged.totalPages;
            merged.finishedDate = todayIso;
          }
          return merged;
        });
        const completedCount = nextBooks.filter((b) => b.status === 'completed').length;
        return {
          ...prev,
          books: nextBooks,
          goals: prev.goals.map((g) =>
            g.title.toLowerCase().includes('book') ? { ...g, current: Math.min(g.target, completedCount) } : g
          ),
        };
      });
    },
    [mutateState, todayIso]
  );

  const deleteBook = useCallback(
    (bookId: string) => {
      mutateState((prev) => ({ ...prev, books: prev.books.filter((b) => b.id !== bookId) }));
      pushToast('Book removed from shelf', 'info');
    },
    [mutateState, pushToast]
  );

  const addQuote = useCallback(
    (quote: Omit<ReadingQuote, 'id' | 'savedAt'>) => {
      mutateState((prev) => ({
        ...prev,
        quotes: [{ ...quote, id: generateId('q'), savedAt: todayIso }, ...prev.quotes],
      }));
      pushToast('Quote saved to your nook', 'success');
    },
    [mutateState, pushToast, todayIso]
  );

  const deleteQuote = useCallback(
    (quoteId: string) => {
      mutateState((prev) => ({ ...prev, quotes: prev.quotes.filter((q) => q.id !== quoteId) }));
    },
    [mutateState]
  );

  // --- GOALS & VISION ---
  const addGoal = useCallback(
    (goal: Omit<Goal, 'id'>) => {
      mutateState((prev) => ({ ...prev, goals: [...prev.goals, { ...goal, id: generateId('g') }] }));
      pushToast(`Goal "${goal.title}" created`, 'success');
    },
    [mutateState, pushToast]
  );

  const updateGoal = useCallback(
    (goalId: string, patch: Partial<Goal>) => {
      mutateState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => {
          if (g.id !== goalId) return g;
          const merged = { ...g, ...patch };
          merged.achieved = merged.current >= merged.target;
          return merged;
        }),
      }));
    },
    [mutateState]
  );

  const deleteGoal = useCallback(
    (goalId: string) => {
      mutateState((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== goalId) }));
      pushToast('Goal removed', 'info');
    },
    [mutateState, pushToast]
  );

  const toggleGoalMilestone = useCallback(
    (goalId: string, milestoneId: string) => {
      mutateState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => {
          if (g.id !== goalId) return g;
          const milestones = g.milestones.map((m) => (m.id === milestoneId ? { ...m, done: !m.done } : m));
          const doneCount = milestones.filter((m) => m.done).length;
          return {
            ...g,
            milestones,
            current: doneCount,
            target: Math.max(1, milestones.length),
            achieved: doneCount === milestones.length && milestones.length > 0,
          };
        }),
      }));
    },
    [mutateState]
  );

  const addGoalMilestone = useCallback(
    (goalId: string, title: string) => {
      mutateState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => {
          if (g.id !== goalId) return g;
          const milestones = [...g.milestones, { id: generateId('gm'), title, done: false }];
          return {
            ...g,
            milestones,
            current: milestones.filter((m) => m.done).length,
            target: milestones.length,
          };
        }),
      }));
    },
    [mutateState]
  );

  const addVisionCard = useCallback(
    (card: Omit<VisionCard, 'id'>) => {
      mutateState((prev) => ({
        ...prev,
        visionBoard: [...prev.visionBoard, { ...card, id: generateId('v') }],
      }));
      pushToast('Added to 2027 vision board', 'success');
    },
    [mutateState, pushToast]
  );

  const deleteVisionCard = useCallback(
    (id: string) => {
      mutateState((prev) => ({ ...prev, visionBoard: prev.visionBoard.filter((v) => v.id !== id) }));
    },
    [mutateState]
  );

  // --- JOURNAL ---
  const saveJournalEntry = useCallback(
    (entry: Omit<JournalEntry, 'id' | 'updatedAt'> & { id?: string }) => {
      mutateState((prev) => {
        const existingIndex = prev.journalEntries.findIndex(
          (j) => (entry.id && j.id === entry.id) || j.date === entry.date
        );
        const now = new Date().toISOString();
        if (existingIndex >= 0) {
          const next = [...prev.journalEntries];
          next[existingIndex] = { ...next[existingIndex], ...entry, id: next[existingIndex].id, updatedAt: now };
          return { ...prev, journalEntries: next };
        }
        const dayLogs = { ...(prev.habitLogs[entry.date] || {}), h_journal: 1 };
        return {
          ...prev,
          journalEntries: [{ ...entry, id: generateId('j'), updatedAt: now }, ...prev.journalEntries],
          habitLogs: { ...prev.habitLogs, [entry.date]: dayLogs },
          xpTotal: prev.xpTotal + 10,
          xpToday: prev.xpToday + 10,
        };
      });
      pushToast('Journal entry saved', 'success');
    },
    [mutateState, pushToast]
  );

  const deleteJournalEntry = useCallback(
    (entryId: string) => {
      mutateState((prev) => ({
        ...prev,
        journalEntries: prev.journalEntries.filter((j) => j.id !== entryId),
      }));
      pushToast('Journal entry deleted', 'info');
    },
    [mutateState, pushToast]
  );

  // --- PROFILE & SETTINGS ---
  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      mutateState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
    },
    [mutateState]
  );

  const toggleWidget = useCallback(
    (key: keyof DashboardWidgets) => {
      mutateState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          widgets: {
            ...prev.profile.widgets,
            [key]: !prev.profile.widgets[key],
          },
        },
      }));
    },
    [mutateState]
  );

  const importStateJson = useCallback(
    (raw: string): boolean => {
      try {
        const parsed = JSON.parse(raw) as BloomState;
        if (!parsed.profile || !Array.isArray(parsed.habits)) {
          pushToast('Invalid Bloom backup file', 'error');
          return false;
        }
        setState({ ...parsed, updatedAt: new Date().toISOString() });
        pushToast('Backup restored successfully', 'success');
        return true;
      } catch {
        pushToast('Could not parse backup JSON', 'error');
        return false;
      }
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createSeedState();
    setState(fresh);
    pushToast('Restored Bloom sanctuary sample data', 'info');
  }, [pushToast]);

  // --- SUPABASE AUTH & SYNC ---
  const configureSupabase = useCallback(
    (url: string, anonKey: string) => {
      saveRuntimeSupabaseConfig({ url, anonKey });
      setConfigVersion((v) => v + 1);
      pushToast('Cloud connection configured', 'success');
    },
    [pushToast]
  );

  const clearSupabaseConfig = useCallback(() => {
    saveRuntimeSupabaseConfig(null);
    setConfigVersion((v) => v + 1);
    pushToast('Switched to Local Mode', 'info');
  }, [pushToast]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const client = getSupabaseClient();
      if (!client) throw new Error('Supabase is not configured yet.');
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      pushToast('Welcome back to Bloom', 'success');
    },
    [pushToast]
  );

  const signUpWithEmail = useCallback(
    async (email: string, password: string, name: string) => {
      const client = getSupabaseClient();
      if (!client) throw new Error('Supabase is not configured yet.');
      const { error } = await client.auth.signUp({
        email,
        password,
        options: { data: { name } },
      });
      if (error) throw error;
      pushToast('Account created — check your email if verification is enabled', 'success');
    },
    [pushToast]
  );

  const signInWithMagicLink = useCallback(
    async (email: string) => {
      const client = getSupabaseClient();
      if (!client) throw new Error('Supabase is not configured yet.');
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) throw error;
      pushToast('Magic sign-in link sent to your inbox', 'success');
    },
    [pushToast]
  );

  const resetPassword = useCallback(async (email: string) => {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase is not configured yet.');
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
    if (error) throw error;
    pushToast('Password reset link sent', 'success');
  }, [pushToast]);

  const confirmed = <A extends unknown[]>(question: string, action: (...args: A) => void) =>
    (...args: A) => { if (window.confirm(question)) action(...args); };

  return (
    <BloomContext.Provider
      value={{
        state,
        todayIso,
        authUser,
        syncStatus,
        supabaseReady,
        toasts,
        pushToast,
        completedHabitsCount,
        activeHabits,
        streakDays,
        level,
        levelProgress,
        lifeBalance,
        finishedBooksThisYear,
        todayWater,
        todaySleep,
        todayMood,
        incrementHabit,
        toggleHabit,
        setHabitLogValue,
        addHabit,
        updateHabit,
        deleteHabit: confirmed('Delete this item?', deleteHabit),
        setWater,
        addWater,
        setSleepHours,
        updateSleepLog,
        addMoodEntry,
        deleteMoodEntry: confirmed('Delete this item?', deleteMoodEntry),
        updateWellnessDay,
        toggleSelfCare,
        addSelfCareItem,
        deleteSelfCareItem: confirmed('Delete this item?', deleteSelfCareItem),
        logBreathingSession,
        addTask,
        updateTask,
        toggleTaskComplete,
        deleteTask: confirmed('Delete this item?', deleteTask),
        addBook,
        updateBook,
        deleteBook: confirmed('Delete this item?', deleteBook),
        addQuote,
        deleteQuote: confirmed('Delete this item?', deleteQuote),
        addGoal,
        updateGoal,
        deleteGoal: confirmed('Delete this item?', deleteGoal),
        toggleGoalMilestone,
        addGoalMilestone,
        addVisionCard,
        deleteVisionCard: confirmed('Delete this item?', deleteVisionCard),
        saveJournalEntry,
        deleteJournalEntry: confirmed('Delete this item?', deleteJournalEntry),
        updateProfile,
        toggleWidget,
        importStateJson,
        resetDemoData: confirmed('Replace everything with sample data? This also syncs to your account.', resetDemoData),
        configureSupabase,
        clearSupabaseConfig,
        signInWithEmail,
        signUpWithEmail,
        signInWithMagicLink,
        signOut,
        editState: mutateState,
        resetPassword,
        syncNow,
      }}
    >
      {children}
    </BloomContext.Provider>
  );
}

export function useBloom(): BloomContextValue {
  const ctx = useContext(BloomContext);
  if (!ctx) throw new Error('useBloom must be used inside BloomProvider');
  return ctx;
}
