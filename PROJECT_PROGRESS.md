# Progress

## Phase 1 (code written, not tested against a live Supabase)
- Per-account local storage; guest key unchanged
- Cloud wins over fresh devices; conditional writes; conflict copy saved in localStorage `<key>:conflict`
- New accounts start without sample data; guest data copied only on confirmation
- Password reset, profiles upsert, re-runnable schema
- Quick Add appends to today's journal entry

## To verify
Two accounts (RLS isolation), two devices, offline then reconnect, password reset, sign-out.
Add your app URL to Supabase Auth redirect URLs.

## Known limits
Whole-snapshot sync (no field merge); no UI to restore a conflict copy; guest data stays on the device.

## Next
Phase 2: streaks, frequency, freezes, task editing, recurrence, delete confirmations, dates, journal refresh after sync.
Phase 3: water jar, palette. Phase 4: reorder, analytics, vision/quote editing, averages, avatar.
Phase 5: mobile grids, routing, reminders, PWA install/offline. Phase 6: tests, docs.

## Phase 2 (done: unit tests and build; not browser-tested)
Streak resets with frequency and freezes, task editing, recurring tasks on Today, delete confirmations, local dates.
Still open: journal form refresh after sync; retroactive ticks do not restore a streak.

## Phase 3 (build passes; not visually checked)
Rounded water jar, daily target control, plan palette tokens. Hard-coded component colours unchanged.

## Phase 4 (build passes; not browser-tested)
Habit reorder and chart, sleep average, water history, mood distribution, quote and vision editing, goal-habit linking.
Still open: avatar initial, journal refresh after sync, Today module gaps (year-aware reading goal, live-time greeting).

## Phase 5 (build passes; not device-tested)
Mobile columns, hash routing, reminders (only while app is open), install prompt, offline asset caching.
Still open: push notifications when closed, PNG icons.

## Phase 6
Done: unit tests (8), RLS test on local Postgres 16 (passed), README checklist, npm test.
Not done: live Supabase, browser and device tests; no automated UI tests.

## Remaining work
Avatar initial; journal refresh after sync; year-aware reading goal; live-time greeting; conflict-copy restore UI; closed-app push; PNG icons.
