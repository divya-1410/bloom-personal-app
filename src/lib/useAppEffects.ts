import { useCallback, useEffect, useState } from 'react';
import { useBloom } from '../context/BloomContext';
import { doneOn, occursOn } from './schedule';
import { toISODate } from './date';
import type { PageRoute } from '../types/bloom';

const PAGES: PageRoute[] = ['today', 'planner', 'habits', 'goals', 'reading', 'wellness', 'journal', 'settings'];
const fromHash = () => PAGES.find((p) => `#${p}` === window.location.hash);

/** Hash routing. Other hashes (Supabase auth tokens) are left alone until the user navigates. */
export function useHashRoute(): [PageRoute, (p: PageRoute) => void] {
  const [route, setRoute] = useState<PageRoute>(() => fromHash() ?? 'today');
  useEffect(() => {
    const onChange = () => setRoute(fromHash() ?? 'today');
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  const navigate = useCallback((p: PageRoute) => { window.location.hash = p; setRoute(p); }, []);
  return [route, navigate];
}

/** Fires task reminders while Bloom is open. */
export function useReminders() {
  const { state } = useBloom();
  useEffect(() => {
    const check = async () => {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      const now = new Date();
      const today = toISODate(now);
      const time = now.toTimeString().slice(0, 5);
      const registration = await navigator.serviceWorker?.getRegistration();
      for (const task of state.tasks) {
        const key = `bloom_reminded:${task.id}:${today}:${time}`;
        if (task.reminder !== time || !occursOn(task, today) || doneOn(task, today) || sessionStorage.getItem(key)) continue;
        sessionStorage.setItem(key, '1');
        if (registration) void registration.showNotification('Bloom reminder', { body: task.title, tag: key });
        else new Notification('Bloom reminder', { body: task.title, tag: key });
      }
    };
    const timer = window.setInterval(() => void check(), 20000);
    return () => window.clearInterval(timer);
  }, [state.tasks]);
}
