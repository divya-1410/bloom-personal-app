export function toISODate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function formatLongDate(date: Date = new Date()): string {
  const weekday = date.toLocaleDateString('en-GB', { weekday: 'long' });
  const day = date.getDate();
  const month = date.toLocaleDateString('en-GB', { month: 'long' });
  return `${weekday} ${day} ${month}`;
}

export function formatShortDate(iso: string): string {
  const d = fromISODate(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

export function formatWeekdayShort(date: Date): string {
  return date.toLocaleDateString('en-GB', { weekday: 'short' });
}

export function getGreetingForScene(scene: 'dawn' | 'morning' | 'sunset' | 'night'): string {
  switch (scene) {
    case 'dawn':
      return 'Early morning';
    case 'morning':
      return 'Good morning';
    case 'sunset':
      return 'Good evening';
    case 'night':
      return 'Good night';
  }
}

export function detectCurrentScene(): 'dawn' | 'morning' | 'sunset' | 'night' {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'morning';
  if (hour >= 17 && hour < 21) return 'sunset';
  return 'night';
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36).slice(-4)}`;
}

export function getWeekDates(anchor: Date): Date[] {
  const day = anchor.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const start = addDays(anchor, mondayOffset);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function getMonthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  const startDay = first.getDay();
  const mondayOffset = startDay === 0 ? -6 : 1 - startDay;
  const start = addDays(first, mondayOffset);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}
