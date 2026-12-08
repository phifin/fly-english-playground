import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Review the registered Firebase Web App and its key restrictions before changing this digest.
const browserKeyDigest = '573abbaf5c5d8816c2c831fa3a62b53b2103dace434ad26c0338898c3266cb75';
const googleKey = /AIza[0-9A-Za-z_-]{35}/g;
const confidential = [
  ['private key', /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/],
  ['service-account credential', /["']type["']\s*:\s*["']service_account["']/],
  ['OAuth client secret', /\bGOCSPX-[\w-]{15,}/],
  ['Google access or refresh token', /\b(?:ya29\.[\w.-]{24,}|1\/\/[\w-]{24,})/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9_]{30,}|github_pat_[A-Za-z0-9_]{40,})/],
  ['cloud access key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['private API token', /\b(?:sk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{30,}|xox[baprs]-[A-Za-z0-9-]{24,})/],
];

export function assertNoCredentials(path, bytes) {
  const body = Buffer.isBuffer(bytes) ? bytes.toString('latin1') : bytes;
  const safePath = JSON.stringify(path.replace(googleKey, '[redacted]').replace(/[A-Za-z0-9_-]{30,}/g, '[redacted]'));
  function reject(kind) {
    throw new Error('Credential check failed (' + kind + ') in ' + safePath + '. Inspect locally before publishing.');
  }
  if (/(?:^|\/)(?:\.env(?:\.(?!example$)[^/]*)?|id_(?:rsa|ed25519)|[^/]*firebase-adminsdk[^/]*\.json|application_default_credentials\.json|[^/]+\.(?:p12|pfx))$/i.test(path)) reject('private configuration file');
  for (const [kind, pattern] of confidential) if (pattern.test(body)) reject(kind);
  const keys = [...body.matchAll(googleKey)];
  if (keys.length) {
    const match = body.match(/^\s*apiKey:\s*(['"])(AIza[\w-]{35})\1,?\s*$/m);
    if (keys.length !== 1 || path !== 'public-config.js' || match?.[2] !== keys[0][0]
        || createHash('sha256').update(match[2]).digest('hex') !== browserKeyDigest) reject('unreviewed Google API key');
  }
}

async function scanTracked(root) {
  const paths = execFileSync('git', ['-C', root, 'ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  for (const path of paths) {
    let body;
    try { body = await readFile(resolve(root, path)); }
    catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    assertNoCredentials(path, body);
  }
  console.log('Credential guard checked ' + paths.length + ' tracked paths.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await scanTracked(process.cwd());
