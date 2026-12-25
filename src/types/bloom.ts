export type PageRoute =
  | 'today'
  | 'planner'
  | 'habits'
  | 'goals'
  | 'reading'
  | 'wellness'
  | 'journal'
  | 'settings';

export type SceneTime = 'dawn' | 'morning' | 'sunset' | 'night';

export type HabitCategory = 'body' | 'mind' | 'life';

export type HabitColor =
  | 'sky'
  | 'blush'
  | 'lavender'
  | 'sage'
  | 'sand'
  | 'mauve';

export type FlowerType = 'daisy' | 'lavender' | 'cosmos' | 'tulip' | 'poppy';

export type HabitIcon =
  | 'droplets'
  | 'dumbbell'
  | 'moon'
  | 'sparkles'
  | 'book'
  | 'laptop'
  | 'sun'
  | 'flower'
  | 'wallet'
  | 'phone'
  | 'footprints'
  | 'pen'
  | 'heart'
  | 'coffee'
  | 'leaf'
  | 'music';

export interface Habit {
  id: string;
  name: string;
  icon: HabitIcon;
  color: HabitColor;
  flower: FlowerType;
  category: HabitCategory;
  target: number;
  step: number;
  unit: string;
  frequency: 'daily' | 'weekdays' | 'weekly';
  streak: number;
  xpReward: number;
  archived?: boolean;
  createdAt: string;
}

export interface HabitLog {
  [habitId: string]: number; // value completed on that date
}

export type MoodType = 'radiant' | 'calm' | 'content' | 'tender' | 'tired' | 'anxious';

export interface MoodEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mood: MoodType;
  note: string;
  createdAt: string;
}

export type TaskPriority = 'high' | 'medium' | 'low';
export type RecurrenceRule = 'none' | 'daily' | 'weekdays' | 'weekly' | 'monthly';

export interface PlannerTask {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:MM
  durationMinutes?: number;
  priority: TaskPriority;
  category: HabitCategory;
  recurrence: RecurrenceRule;
  reminder?: string; // HH:MM
  notes?: string;
  completed: boolean;
  completedDates?: string[]; // for recurring instances
  isTopPriority?: boolean;
  topPriorityOrder?: number;
}

export type BookStatus = 'reading' | 'completed' | 'want';

export interface Book {
  id: string;
  title: string;
  author: string;
  status: BookStatus;
  currentPage: number;
  totalPages: number;
  spineColor: string;
  accentColor: string;
  coverPattern: 'waves' | 'horizon' | 'botanical' | 'minimal' | 'arch';
  rating?: number;
  finishedDate?: string;
  bookmarkPage?: number;
  notes?: string;
  addedAt: string;
}

export interface ReadingQuote {
  id: string;
  text: string;
  bookTitle: string;
  author: string;
  page?: number;
  savedAt: string;
}

export interface GoalMilestone {
  id: string;
  title: string;
  done: boolean;
}

export interface Goal {
  id: string;
  title: string;
  quote: string;
  category: 'Mind' | 'Body' | 'Growth' | 'Work & Study' | 'Money' | 'Life';
  color: HabitColor;
  icon: HabitIcon;
  targetDate: string; // e.g. "Mar 2027"
  kind: 'counter' | 'milestones';
  current: number;
  target: number;
  unit: string;
  linkedHabitId?: string;
  milestones: GoalMilestone[];
  achieved?: boolean;
}

export interface VisionCard {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  color: HabitColor;
  accentNote: string;
}

export interface SelfCareItem {
  id: string;
  label: string;
  period: 'morning' | 'afternoon' | 'evening';
  completedDates: string[];
}

export interface SleepLog {
  date: string; // YYYY-MM-DD
  hours: number;
  bedtime: string;
  wakeTime: string;
  quality: number; // 1-5
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  body: string;
  gratitude: string[];
  privateNote: string;
  isPrivateLocked: boolean;
  mood: MoodType;
  tags: string[];
  updatedAt: string;
}

export interface DashboardWidgets {
  habits: boolean;
  water: boolean;
  priorities: boolean;
  horizon: boolean;
  mood: boolean;
  library: boolean;
  sleep: boolean;
  orchard: boolean;
  breathe: boolean;
  lifeBalance: boolean;
  consistency: boolean;
}

export type ThemeWarmth = 'linen' | 'rose' | 'sage';

export interface UserProfile {
  name: string;
  email: string;
  themeWarmth: ThemeWarmth;
  defaultScene: SceneTime;
  waterGoal: number;
  waterUnit: 'glasses' | 'ml' | 'oz';
  sleepGoal: number;
  stepGoal: number;
  readingGoal: number;
  streakFreezes: number;
  widgets: DashboardWidgets;
  animationsEnabled: boolean;
}

export interface WellnessDay {
  steps: number;
  movementMinutes: number;
  workoutNote?: string;
  waterGlasses: number;
  breathingMinutes: number;
}

export interface BloomState {
  profile: UserProfile;
  habits: Habit[];
  habitLogs: Record<string, HabitLog>; // date -> { habitId: value }
  consistencyHistory: Record<string, number>; // date -> 0..1 intensity
  waterLogs: Record<string, number>; // date -> glasses
  sleepLogs: Record<string, SleepLog>;
  wellnessDays: Record<string, WellnessDay>;
  moodEntries: MoodEntry[];
  tasks: PlannerTask[];
  books: Book[];
  quotes: ReadingQuote[];
  goals: Goal[];
  visionBoard: VisionCard[];
  selfCare: SelfCareItem[];
  journalEntries: JournalEntry[];
  xpTotal: number;
  xpToday: number;
  xpDate: string;
  streakCheckedDate?: string;
  lastSyncedAt?: string;
  updatedAt: string;
}

export interface AuthUser {
  profileComplete?: boolean;
  phone?: string;
  id: string;
  email: string;
  name?: string;
}

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'offline' | 'error';