import test from 'node:test';
import assert from 'node:assert/strict';
import { decide, stateKey } from '../src/lib/syncLogic.ts';

test('cloud beats a fresh device', () => assert.equal(decide(false, { base: null, dirty: false }, 't1'), 'remote'));
test('offline edits on same base are kept', () => assert.equal(decide(true, { base: 't1', dirty: true }, 't1'), 'cache'));
test('diverged copies are a conflict', () => assert.equal(decide(true, { base: 't1', dirty: true }, 't2'), 'conflict'));
test('accounts use separate keys', () => assert.notEqual(stateKey('a'), stateKey('b')));
