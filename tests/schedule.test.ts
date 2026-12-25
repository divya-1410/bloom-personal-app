import test from 'node:test';
import assert from 'node:assert/strict';
import { occursOn, rollover } from '../src/lib/schedule.ts';

const state = (frequency: string, freezes: number, checked: string): any => ({
  habits: [{ id: 'h', target: 1, streak: 5, frequency }], habitLogs: {},
  profile: { streakFreezes: freezes }, streakCheckedDate: checked,
});
test('missed day resets', () => assert.equal(rollover(state('daily', 0, '2026-12-23'), '2026-12-24').habits[0].streak, 0));
test('freeze protects', () => assert.equal(rollover(state('daily', 1, '2026-12-23'), '2026-12-24').habits[0].streak, 5));
test('weekend skipped', () => assert.equal(rollover(state('weekdays', 0, '2026-12-19'), '2026-12-21').habits[0].streak, 5));
test('monthly 31st', () => assert.ok(occursOn({ date: '2026-10-31', recurrence: 'monthly' } as any, '2026-11-30')));
