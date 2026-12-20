import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { APP_VERSION } from '../js/version.js';

test('la versión de sw.js coincide con js/version.js', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const m = sw.match(/const APP_VERSION = '([^']+)'/);
  assert.ok(m, 'sw.js debe declarar APP_VERSION');
  assert.equal(m[1], APP_VERSION);
});
