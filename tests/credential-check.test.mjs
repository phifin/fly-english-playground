import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertNoCredentials } from '../scripts/check-credentials.mjs';

test('only the registered browser identifier in its reviewed field passes', async () => {
  const source = await readFile(new URL('../public-config.js', import.meta.url), 'utf8');
  assert.doesNotThrow(() => assertNoCredentials('public-config.js', source));
  assert.throws(() => assertNoCredentials('src/copy.js', source), /unreviewed/);
  assert.throws(() => assertNoCredentials('public-config.js', source.replace('apiKey:', 'other:')), /unreviewed/);
  assert.throws(() => assertNoCredentials('public-config.js', source + source), /unreviewed/);
});

test('credential guard fails without echoing matched text', () => {
  const samples = ['AIza' + 'a'.repeat(35), 'ghp_' + 'a'.repeat(36), ['-----BEGIN', 'PRIVATE KEY-----'].join(' '), 'GOCSPX-' + 'x'.repeat(23)];
  for (const sample of samples) {
    assert.throws(() => assertNoCredentials('public-config.js', 'apiKey: "' + sample + '"'), error =>
      error.message.includes('public-config.js') && !error.message.includes(sample));
  }
  assert.throws(() => assertNoCredentials('.env.local', ''), /private configuration/);
  assert.doesNotThrow(() => assertNoCredentials('.env.example', ''));
});
