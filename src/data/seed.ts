import { addDays, toISODate } from '../lib/date';
import type { BloomState } from '../types/bloom';

function buildConsistencyHistory(today: Date): Record<string, number> {
  const history: Record<string, number> = {};
  const totalDays = 37 * 7;
  // Deterministic soft organic pattern matching the reference heatmap
  for (let i = totalDays - 1; i >= 0; i--) {
    const d = addDays(today, -i);
    const iso = toISODate(d);
    const weeksAgo = Math.floor(i / 7);
    if (weeksAgo > 24) {
      history[iso] = 0;
    } else {
      const seed = Math.sin(i * 12.9898) * 43758.5453;
      const frac = seed - Math.floor(seed);
      // Slight softer dip around 6 weeks ago like the reference
      if (weeksAgo === 6 && d.getDay() !== 0 && d.getDay() !== 6 && frac > 0.35) {
        history[iso] = 0;
      } else if (i === 0) {
        history[iso] = 0.42;
      } else if (frac > 0.85) {
        history[iso] = 0.45;
      } else if (frac > 0.55) {
        history[iso] = 0.72;
      } else {
        history[iso] = 0.94;
      }
    }
  }
  return history;
}

export function createSeedState(): BloomState {
  const today = new Date();
  const todayIso = toISODate(today);
  const yesterdayIso = toISODate(addDays(today, -1));
  const twoDaysAgoIso = toISODate(addDays(today, -2));
  const tomorrowIso = toISODate(addDays(today, 1));
  const inThreeDaysIso = toISODate(addDays(today, 3));
  const daysUntilSunday = (7 - today.getDay()) % 7 || 7;
  const nextSundayIso = toISODate(addDays(today, daysUntilSunday));

  const sleepLogs: BloomState['sleepLogs'] = {};
  const sampleHours = [7.5, 8.2, 7.0, 6.2, 7.8, 8.4, 8.0];
  for (let i = 6; i >= 0; i--) {
    const iso = toISODate(addDays(today, -i));
    sleepLogs[iso] = {
      date: iso,
      hours: sampleHours[6 - i],
      bedtime: '22:45',
      wakeTime: '06:45',
      quality: i === 3 ? 3 : 4,
    };
  }

  const waterLogs: Record<string, number> = {
    [toISODate(addDays(today, -6))]: 7,
    [toISODate(addDays(today, -5))]: 8,
    [toISODate(addDays(today, -4))]: 6,
    [toISODate(addDays(today, -3))]: 8,
    [toISODate(addDays(today, -2))]: 7,
    [yesterdayIso]: 8,
    [todayIso]: 5,
  };

  const wellnessDays: BloomState['wellnessDays'] = {
    [toISODate(addDays(today, -3))]: { steps: 7420, movementMinutes: 35, workoutNote: 'Evening park walk', waterGlasses: 8, breathingMinutes: 5 },
    [twoDaysAgoIso]: { steps: 9120, movementMinutes: 48, workoutNote: 'Morning Pilates', waterGlasses: 7, breathingMinutes: 3 },
    [yesterdayIso]: { steps: 10340, movementMinutes: 55, workoutNote: 'Strength + stretch', waterGlasses: 8, breathingMinutes: 10 },
    [todayIso]: { steps: 6480, movementMinutes: 30, workoutNote: 'Morning sunlight walk', waterGlasses: 5, breathingMinutes: 3 },
  };

  const habitLogs: BloomState['habitLogs'] = {
    [twoDaysAgoIso]: {
      h_water: 8, h_gym: 45, h_sleep: 8, h_meditation: 10, h_read: 20, h_deepwork: 120,
      h_skincare_am: 1, h_skincare_pm: 1, h_nospend: 1, h_journal: 1, h_steps: 9000,
    },
    [yesterdayIso]: {
      h_water: 8, h_gym: 45, h_sleep: 8, h_meditation: 10, h_read: 20, h_deepwork: 90,
      h_skincare_am: 1, h_skincare_pm: 1, h_family: 1, h_steps: 10000, h_journal: 1,
    },
    [todayIso]: {
      h_water: 5,
      h_gym: 0,
      h_sleep: 8,
      h_meditation: 10,
      h_read: 8,
      h_deepwork: 45,
      h_skincare_am: 1,
      h_skincare_pm: 0,
      h_nospend: 0,
      h_family: 0,
      h_steps: 6480,
      h_journal: 0,
      h_language: 15,
      h_vitamins: 1,
    },
  };

  return {
    streakCheckedDate: todayIso,
    profile: {
      name: 'Maya',
      email: 'maya@bloom.local',
      themeWarmth: 'linen',
      defaultScene: 'morning',
      waterGoal: 8,
      waterUnit: 'glasses',
      sleepGoal: 8,
      stepGoal: 10000,
      readingGoal: 24,
      streakFreezes: 2,
      animationsEnabled: true,
      widgets: {
        habits: true,
        water: true,
        priorities: true,
        horizon: true,
        mood: true,
        library: true,
        sleep: true,
        orchard: true,
        breathe: true,
        lifeBalance: true,
        consistency: true,
      },
    },
    habits: [
      { id: 'h_water', name: 'Drink water', icon: 'droplets', color: 'sky', flower: 'daisy', category: 'body', target: 8, step: 1, unit: 'glasses', frequency: 'daily', streak: 28, xpReward: 10, createdAt: twoDaysAgoIso },
      { id: 'h_gym', name: 'Gym / workout', icon: 'dumbbell', color: 'blush', flower: 'cosmos', category: 'body', target: 45, step: 15, unit: 'm', frequency: 'daily', streak: 12, xpReward: 15, createdAt: twoDaysAgoIso },
      { id: 'h_sleep', name: 'Sleep', icon: 'moon', color: 'lavender', flower: 'poppy', category: 'body', target: 8, step: 1, unit: 'hours', frequency: 'daily', streak: 3, xpReward: 15, createdAt: twoDaysAgoIso },
      { id: 'h_meditation', name: 'Meditation', icon: 'sparkles', color: 'sage', flower: 'lavender', category: 'mind', target: 10, step: 5, unit: 'm', frequency: 'daily', streak: 17, xpReward: 15, createdAt: twoDaysAgoIso },
      { id: 'h_read', name: 'Read', icon: 'book', color: 'sand', flower: 'tulip', category: 'mind', target: 20, step: 5, unit: 'pages', frequency: 'daily', streak: 10, xpReward: 10, createdAt: twoDaysAgoIso },
      { id: 'h_deepwork', name: 'Deep work', icon: 'laptop', color: 'sky', flower: 'daisy', category: 'life', target: 120, step: 30, unit: 'm', frequency: 'weekdays', streak: 16, xpReward: 20, createdAt: twoDaysAgoIso },
      { id: 'h_skincare_am', name: 'Skincare AM', icon: 'sun', color: 'blush', flower: 'tulip', category: 'body', target: 1, step: 1, unit: 'done', frequency: 'daily', streak: 47, xpReward: 10, createdAt: twoDaysAgoIso },
      { id: 'h_skincare_pm', name: 'Skincare PM', icon: 'flower', color: 'mauve', flower: 'cosmos', category: 'body', target: 1, step: 1, unit: 'done', frequency: 'daily', streak: 10, xpReward: 10, createdAt: twoDaysAgoIso },
      { id: 'h_nospend', name: 'No-spend day', icon: 'wallet', color: 'sage', flower: 'daisy', category: 'life', target: 1, step: 1, unit: 'done', frequency: 'daily', streak: 6, xpReward: 10, createdAt: twoDaysAgoIso },
      { id: 'h_family', name: 'Call family', icon: 'phone', color: 'mauve', flower: 'poppy', category: 'life', target: 1, step: 1, unit: 'done', frequency: 'weekly', streak: 4, xpReward: 15, createdAt: twoDaysAgoIso },
      { id: 'h_steps', name: 'Steps', icon: 'footprints', color: 'sand', flower: 'lavender', category: 'body', target: 10000, step: 2000, unit: 'steps', frequency: 'daily', streak: 9, xpReward: 15, createdAt: twoDaysAgoIso },
      { id: 'h_journal', name: 'Journaling', icon: 'pen', color: 'lavender', flower: 'tulip', category: 'mind', target: 1, step: 1, unit: 'done', frequency: 'daily', streak: 5, xpReward: 10, createdAt: twoDaysAgoIso },
      { id: 'h_language', name: 'Learn a language', icon: 'music', color: 'sage', flower: 'cosmos', category: 'mind', target: 30, step: 15, unit: 'm', frequency: 'daily', streak: 14, xpReward: 15, createdAt: twoDaysAgoIso },
      { id: 'h_vitamins', name: 'Herbal tea & vitamins', icon: 'leaf', color: 'sand', flower: 'daisy', category: 'body', target: 1, step: 1, unit: 'done', frequency: 'daily', streak: 22, xpReward: 10, createdAt: twoDaysAgoIso },
    ],
    habitLogs,
    consistencyHistory: buildConsistencyHistory(today),
    waterLogs,
    sleepLogs,
    wellnessDays,
    moodEntries: [
      { id: 'm1', date: twoDaysAgoIso, mood: 'content', note: 'Slow rainy evening with peppermint tea and my novel.', createdAt: `${twoDaysAgoIso}T20:10:00Z` },
      { id: 'm2', date: yesterdayIso, mood: 'radiant', note: 'Long morning walk in the crisp sun and great focus block.', createdAt: `${yesterdayIso}T14:20:00Z` },
      { id: 'm3', date: todayIso, mood: 'calm', note: 'Feeling grounded and gentle heading into the afternoon.', createdAt: `${todayIso}T09:15:00Z` },
    ],
    tasks: [
      { id: 't1', title: 'Review quarterly product roadmap', date: todayIso, time: '09:30', durationMinutes: 60, priority: 'high', category: 'life', recurrence: 'none', completed: false, isTopPriority: true, topPriorityOrder: 1, notes: 'Focus on Q1 gentle milestones.' },
      { id: 't2', title: 'Afternoon Pilates & stretch', date: todayIso, time: '14:00', durationMinutes: 45, priority: 'medium', category: 'body', recurrence: 'weekdays', completed: false, isTopPriority: true, topPriorityOrder: 2 },
      { id: 't3', title: 'Prep slides for Thursday', date: todayIso, time: '16:30', durationMinutes: 45, priority: 'high', category: 'life', recurrence: 'none', completed: false, isTopPriority: true, topPriorityOrder: 3 },
      { id: 't4', title: 'Water balcony herbs & monstera', date: todayIso, time: '08:30', durationMinutes: 15, priority: 'low', category: 'life', recurrence: 'weekly', completed: true },
      { id: 't5', title: 'Send birthday postcard to Clara', date: tomorrowIso, time: '11:00', durationMinutes: 20, priority: 'medium', category: 'life', recurrence: 'none', completed: false },
      { id: 't6', title: 'Weekly Sunday pantry reset', date: nextSundayIso, time: '15:00', durationMinutes: 40, priority: 'low', category: 'body', recurrence: 'weekly', completed: false },
      { id: 't7', title: 'Draft issue #3 of design newsletter', date: inThreeDaysIso, time: '10:00', durationMinutes: 90, priority: 'high', category: 'mind', recurrence: 'weekly', completed: false },
      { id: 't8', title: 'Morning breathwork check-in', date: todayIso, time: '07:45', durationMinutes: 10, priority: 'medium', category: 'mind', recurrence: 'daily', reminder: '07:40', completed: true },
    ],
    books: [
      { id: 'b1', title: 'Tomorrow, and Tomorrow, and Tomorrow', author: 'Gabrielle Zevin', status: 'reading', currentPage: 268, totalPages: 416, spineColor: '#4c718f', accentColor: '#d9c89f', coverPattern: 'waves', addedAt: twoDaysAgoIso },
      { id: 'b2', title: 'Four Thousand Weeks', author: 'Oliver Burkeman', status: 'reading', currentPage: 74, totalPages: 288, spineColor: '#b3994b', accentColor: '#dfd0a0', coverPattern: 'horizon', addedAt: twoDaysAgoIso },
      { id: 'b3', title: 'The Creative Act', author: 'Rick Rubin', status: 'want', currentPage: 0, totalPages: 432, spineColor: '#d4d0c8', accentColor: '#5c554c', coverPattern: 'minimal', addedAt: twoDaysAgoIso },
      { id: 'b4', title: 'Pachinko', author: 'Min Jin Lee', status: 'want', currentPage: 0, totalPages: 490, spineColor: '#8d3b62', accentColor: '#e2c5d3', coverPattern: 'arch', addedAt: twoDaysAgoIso },
      { id: 'b5', title: 'Wintering', author: 'Katherine May', status: 'want', currentPage: 0, totalPages: 242, spineColor: '#6d94b0', accentColor: '#d4e2ec', coverPattern: 'botanical', addedAt: twoDaysAgoIso },
      { id: 'b6', title: 'The Song of Achilles', author: 'Madeline Miller', status: 'want', currentPage: 0, totalPages: 378, spineColor: '#3f7b7a', accentColor: '#c7dddd', coverPattern: 'minimal', addedAt: twoDaysAgoIso },
      { id: 'b7', title: 'Piranesi', author: 'Susanna Clarke', status: 'completed', currentPage: 274, totalPages: 274, spineColor: '#693458', accentColor: '#decad7', coverPattern: 'arch', rating: 5, finishedDate: '2026-01-19', addedAt: '2026-01-01' },
      { id: 'b8', title: 'The Midnight Library', author: 'Matt Haig', status: 'completed', currentPage: 304, totalPages: 304, spineColor: '#2f496c', accentColor: '#d8e1eb', coverPattern: 'horizon', rating: 4, finishedDate: '2026-02-12', addedAt: '2026-01-20' },
      { id: 'b9', title: 'Atomic Habits', author: 'James Clear', status: 'completed', currentPage: 320, totalPages: 320, spineColor: '#d5cfbe', accentColor: '#564e44', coverPattern: 'minimal', rating: 5, finishedDate: '2026-03-04', addedAt: '2026-02-15' },
      { id: 'b10', title: 'Klara and the Sun', author: 'Kazuo Ishiguro', status: 'completed', currentPage: 303, totalPages: 303, spineColor: '#a8473c', accentColor: '#f0d8d1', coverPattern: 'horizon', rating: 5, finishedDate: '2026-04-11', addedAt: '2026-03-10' },
      { id: 'b11', title: 'Braiding Sweetgrass', author: 'Robin Wall Kimmerer', status: 'completed', currentPage: 408, totalPages: 408, spineColor: '#3f6e49', accentColor: '#d7e5d5', coverPattern: 'botanical', rating: 5, finishedDate: '2026-05-23', addedAt: '2026-04-14' },
      { id: 'b12', title: 'Circe', author: 'Madeline Miller', status: 'completed', currentPage: 393, totalPages: 393, spineColor: '#b5904b', accentColor: '#f0e2c3', coverPattern: 'waves', rating: 5, finishedDate: '2026-06-29', addedAt: '2026-05-28' },
      { id: 'b13', title: 'Deep Work', author: 'Cal Newport', status: 'completed', currentPage: 296, totalPages: 296, spineColor: '#2d3f4d', accentColor: '#cbd6de', coverPattern: 'minimal', rating: 4, finishedDate: '2026-07-30', addedAt: '2026-07-02' },
      { id: 'b14', title: 'Normal People', author: 'Sally Rooney', status: 'completed', currentPage: 273, totalPages: 273, spineColor: '#8ba8b0', accentColor: '#edf3f4', coverPattern: 'minimal', rating: 4, finishedDate: '2026-08-22', addedAt: '2026-08-01' },
      { id: 'b15', title: 'The Overstory', author: 'Richard Powers', status: 'completed', currentPage: 502, totalPages: 502, spineColor: '#395d46', accentColor: '#cce0d2', coverPattern: 'botanical', rating: 5, finishedDate: '2026-10-08', addedAt: '2026-08-25' },
      { id: 'b16', title: 'Educated', author: 'Tara Westover', status: 'completed', currentPage: 334, totalPages: 334, spineColor: '#9c6252', accentColor: '#ebd9d2', coverPattern: 'arch', rating: 5, finishedDate: '2026-11-15', addedAt: '2026-10-12' },
      { id: 'b17', title: 'Stillness Is the Key', author: 'Ryan Holiday', status: 'completed', currentPage: 288, totalPages: 288, spineColor: '#6f6582', accentColor: '#dfdbe8', coverPattern: 'minimal', rating: 4, finishedDate: '2026-12-06', addedAt: '2026-11-18' },
    ],
    quotes: [
      { id: 'q1', text: 'The day will happen whether or not you worry about it. The only question is whether you let yourself actually live inside it.', bookTitle: 'Four Thousand Weeks', author: 'Oliver Burkeman', page: 71, savedAt: yesterdayIso },
      { id: 'q2', text: 'What is a game? It’s tomorrow, and tomorrow, and tomorrow. It’s the possibility of infinite rebirth, infinite redemption.', bookTitle: 'Tomorrow, and Tomorrow, and Tomorrow', author: 'Gabrielle Zevin', page: 142, savedAt: twoDaysAgoIso },
      { id: 'q3', text: 'Attention is the beginning of devotion. Notice what is blooming quietly right beside you.', bookTitle: 'Braiding Sweetgrass', author: 'Robin Wall Kimmerer', page: 221, savedAt: '2026-11-04' },
    ],
    goals: [
      {
        id: 'g1',
        title: 'Meditate 100 times',
        quote: 'A quieter head, one breath at a time.',
        category: 'Mind',
        color: 'lavender',
        icon: 'leaf',
        targetDate: 'Mar 2027',
        kind: 'counter',
        current: 60,
        target: 100,
        unit: 'sessions',
        linkedHabitId: 'h_meditation',
        milestones: [],
      },
      {
        id: 'g2',
        title: 'Read 24 books',
        quote: 'Less scrolling, more stories.',
        category: 'Growth',
        color: 'sage',
        icon: 'book',
        targetDate: 'Aug 2027',
        kind: 'counter',
        current: 11,
        target: 24,
        unit: 'books',
        milestones: [],
      },
      {
        id: 'g3',
        title: 'Launch my design newsletter',
        quote: 'Share what I learn, build in public.',
        category: 'Work & Study',
        color: 'sky',
        icon: 'sparkles',
        targetDate: 'Apr 2027',
        kind: 'milestones',
        current: 2,
        target: 5,
        unit: 'milestones',
        milestones: [
          { id: 'gm1', title: 'Pick a name', done: true },
          { id: 'gm2', title: 'Write 3 issues ahead', done: true },
          { id: 'gm3', title: 'Design the template', done: false },
          { id: 'gm4', title: 'Tell 20 friends', done: false },
          { id: 'gm5', title: 'Hit send', done: false },
        ],
      },
      {
        id: 'g4',
        title: 'Hold a 20-minute conversation in Spanish',
        quote: 'For Lisbon, Madrid and Abuela.',
        category: 'Growth',
        color: 'sage',
        icon: 'music',
        targetDate: 'Sep 2027',
        kind: 'counter',
        current: 41.7,
        target: 100,
        unit: 'hours',
        linkedHabitId: 'h_language',
        milestones: [],
      },
      {
        id: 'g5',
        title: 'Save a $6,000 safety net',
        quote: 'Calm money, calm mind.',
        category: 'Money',
        color: 'sage',
        icon: 'wallet',
        targetDate: 'Oct 2027',
        kind: 'counter',
        current: 3900,
        target: 6000,
        unit: 'dollars',
        milestones: [],
      },
      {
        id: 'g6',
        title: 'Run a peaceful 10K by autumn',
        quote: 'Steady cadence, soft shoulders, fresh air.',
        category: 'Body',
        color: 'blush',
        icon: 'footprints',
        targetDate: 'Nov 2027',
        kind: 'milestones',
        current: 1,
        target: 4,
        unit: 'milestones',
        milestones: [
          { id: 'gr1', title: 'Run 3K comfortably', done: true },
          { id: 'gr2', title: 'Complete a 5K morning jog', done: false },
          { id: 'gr3', title: 'Build up to 8K trail run', done: false },
          { id: 'gr4', title: 'Finish my first 10K', done: false },
        ],
      },
    ],
    visionBoard: [
      { id: 'v1', title: 'Slow mornings & sunlight', subtitle: 'Tea by the window before opening any screen.', category: 'Ritual', color: 'sand', accentNote: 'Daily anchor' },
      { id: 'v2', title: 'Coastal autumn escape', subtitle: 'Sketchbooks, linen dresses, and sea breeze walks in Lisbon.', category: 'Travel', color: 'sky', accentNote: 'September 2027' },
      { id: 'v3', title: 'A flourishing home garden', subtitle: 'Lavender, rosemary, climbing jasmine, and ceramic pots.', category: 'Home', color: 'sage', accentNote: 'Spring bloom' },
      { id: 'v4', title: 'Creative studio courage', subtitle: 'Publishing thoughtful essays and lettering prints.', category: 'Craft', color: 'lavender', accentNote: 'Newsletter' },
      { id: 'v5', title: 'Strong, supple energy', subtitle: 'Pilates twice a week, joyful walks, deep 8-hour rest.', category: 'Body', color: 'blush', accentNote: 'Vitality' },
      { id: 'v6', title: 'Letters & Sunday dinners', subtitle: 'More unhurried hours around the table with people I love.', category: 'Life', color: 'mauve', accentNote: 'Connection' },
    ],
    selfCare: [
      { id: 'sc1', label: 'Dry brush & warm shower', period: 'morning', completedDates: [yesterdayIso, todayIso] },
      { id: 'sc2', label: 'SPF & hydrating mist', period: 'morning', completedDates: [yesterdayIso, todayIso] },
      { id: 'sc3', label: '5 minutes of shoulder stretches', period: 'afternoon', completedDates: [yesterdayIso] },
      { id: 'sc4', label: 'Herbal tea screen-free break', period: 'afternoon', completedDates: [yesterdayIso] },
      { id: 'sc5', label: 'Lavender oil & night skincare', period: 'evening', completedDates: [yesterdayIso] },
      { id: 'sc6', label: 'Read 20 pages in warm lamp light', period: 'evening', completedDates: [yesterdayIso] },
    ],
    journalEntries: [
      {
        id: 'j1',
        date: todayIso,
        title: 'A quiet morning start',
        body: 'The winter air felt remarkably gentle today. I sat beside the window with warm ginger tea and let the first hour pass without checking notifications. It made the rest of the morning feel twice as spacious.',
        gratitude: [
          'Soft pale sunlight across the wooden table',
          'A calm, restorative eight hours of sleep',
          'Good music while tidying the kitchen',
        ],
        privateNote: 'Remember to keep Friday evening completely unscheduled so I can rest deeply.',
        isPrivateLocked: false,
        mood: 'calm',
        tags: ['morning', 'stillness', 'winter'],
        updatedAt: `${todayIso}T09:30:00Z`,
      },
      {
        id: 'j2',
        date: yesterdayIso,
        title: 'Golden hour walk',
        body: 'Walked all the way past the botanical garden just as the clouds turned peach. Four Thousand Weeks reminded me that trying to clear the entire to-do list is a mirage — choosing three meaningful things is enough.',
        gratitude: [
          'A voice note from my sister',
          'Freshly baked cardamom buns',
          'Finally finishing the outline for issue two',
        ],
        privateNote: 'Check in with myself on why I rushed during lunch today — slow down tomorrow.',
        isPrivateLocked: true,
        mood: 'radiant',
        tags: ['walk', 'reading', 'reflection'],
        updatedAt: `${yesterdayIso}T21:15:00Z`,
      },
    ],
    xpTotal: 2745,
    xpToday: 65,
    xpDate: todayIso,
    updatedAt: new Date().toISOString(),
  };
}
