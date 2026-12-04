/**
 * Antigravity OAuth client credential, baked in at build time.
 *
 * `electron/services/AntigravityService.ts` carried the installed client's
 * public OAuth client_id/secret as literals. Google refuses the token exchange
 * without the secret, but a committed `GOCSPX-` value is flagged by GitHub
 * secret scanning, blocks the push and is reported to Google — so the literals
 * are kept OUT of the repo, exactly like the calendar client secret
 * (scripts/lib/calendar-client-secret.cjs).
 *
 * Set them in the environment or `.env`:
 *   ANTIGRAVITY_CLIENT_ID=...apps.googleusercontent.com
 *   ANTIGRAVITY_CLIENT_SECRET=GOCSPX-...
 *
 * scripts/build-electron.js substitutes them for the BAKED expressions below
 * via esbuild `define`; the TypeScript reads those expressions. A build made
 * without them ships an Antigravity integration that cannot exchange tokens,
 * which is the correct behaviour for a fork that does not own the credential.
 */
const fs = require('fs');
const path = require('path');

const ID_ENV = 'ANTIGRAVITY_CLIENT_ID';
const SECRET_ENV = 'ANTIGRAVITY_CLIENT_SECRET';
const ID_EXPRESSION = 'process.env.NATIVELY_BAKED_ANTIGRAVITY_CLIENT_ID';
const SECRET_EXPRESSION = 'process.env.NATIVELY_BAKED_ANTIGRAVITY_CLIENT_SECRET';

function readDotEnv(rootDir) {
  const envFile = path.join(rootDir, '.env');
  if (!fs.existsSync(envFile)) return {};
  try {
    return require('dotenv').parse(fs.readFileSync(envFile));
  } catch {
    return {};
  }
}

function resolveAntigravityOAuth(rootDir, env = process.env) {
  const dotenv = readDotEnv(rootDir);
  const id = (env[ID_ENV] || dotenv[ID_ENV] || '').trim();
  const secret = (env[SECRET_ENV] || dotenv[SECRET_ENV] || '').trim();
  return { id, secret };
}

module.exports = {
  ID_ENV,
  SECRET_ENV,
  ID_EXPRESSION,
  SECRET_EXPRESSION,
  resolveAntigravityOAuth,
};
