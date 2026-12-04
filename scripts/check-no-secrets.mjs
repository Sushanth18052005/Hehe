/**
 * Pre-push secret guard.
 *
 * Scans every file that git would actually commit (tracked + untracked, minus
 * .gitignore) for API keys, tokens and private keys, and exits non-zero if it
 * finds one. Run before a push:
 *
 *   node scripts/check-no-secrets.mjs
 *   node scripts/check-no-secrets.mjs --staged   # only the staged tree (CI/hook)
 *
 * It deliberately has no dependencies so it works on a fresh clone. It is
 * conservative: the goal is to catch a key before it is public, not to be
 * complete about every provider's format.
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const stagedOnly = process.argv.includes('--staged');

/** Paths that are never source and never worth scanning. */
const SKIP_DIR = /(^|\/)(node_modules|dist|dist-electron|release|release-soundbar|\.git|coverage|\.asar-extract)(\/|$)/;
const SKIP_FILE = /(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$/;

/** Binary-ish extensions: a secret in a PNG is not a leak we can act on. */
const BINARY = /\.(png|jpe?g|gif|webp|ico|icns|onnx|gguf|node|dll|exe|dmg|zip|gz|mp4|mp3|wav|wasm|bin|pdf|woff2?|ttf|db|asar)$/i;

const PATTERNS = [
  { name: 'OpenAI-style key', re: /\bsk-[A-Za-z0-9_-]{20,}\b/g },
  { name: 'Groq key', re: /\bgsk_[A-Za-z0-9]{20,}\b/g },
  { name: 'Anthropic key', re: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/g },
  { name: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{30,}\b/g },
  { name: 'AWS access key', re: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/g },
  { name: 'Slack token', re: /\bxox[abps]-[A-Za-z0-9-]{10,}\b/g },
  { name: 'Stripe key', re: /\b[rs]k_live_[A-Za-z0-9]{20,}\b/g },
  { name: 'JWT', re: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g },
  { name: 'Private key block', re: /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/g },
  { name: 'Azure/ElevenLabs 32-hex', re: /\b[0-9a-f]{32}\b/gi },
];

/**
 * A 32-hex string is very common (hashes, UUIDs, checksums). Only flag one when
 * the line also names a key/secret/token, so ordinary code does not trip it.
 */
const HEX_NEEDS_CONTEXT = /(api[_-]?key|secret|token|subscription|password|credential)/i;

/** Lines that are obviously examples, not real secrets. */
const PLACEHOLDER = /(your[_-]?(key|token|api)|example|placeholder|dummy|xxx+|redacted|changeme|<[^>]+>|\$\{|process\.env)/i;

/**
 * A value that is obviously synthetic even though it matches a key format:
 * long runs of one character, a sequential alphabet/digits run, or the words
 * "LIVE"/"XYZ"/"typed-by-user"/"test" inside it. Real keys are random.
 */
const SYNTHETIC = /(.)\1{4,}|abcdefg|0123456|deadbeef|XYZ|LIVE|typed-by-user|not-a-real|fake/i;

/** Test files: a format-matching value there is usually a fixture. */
const TEST_PATH = /(^|\/)(__tests__|__mocks__|tests?|spec)(\/|$)|\.(test|spec)\.[cm]?[jt]sx?$/i;

function gitFiles() {
  try {
    const args = stagedOnly
      ? ['diff', '--cached', '--name-only', '--diff-filter=ACMR']
      : ['ls-files', '--cached', '--others', '--exclude-standard'];
    const out = execSync(`git ${args.join(' ')}`, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return out.split('\n').map((s) => s.trim()).filter(Boolean);
  } catch {
    // Not a git repo yet: walk the tree minus the obvious build output.
    const files = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const rel = path.relative(ROOT, path.join(dir, entry.name)).replace(/\\/g, '/');
        if (SKIP_DIR.test(rel + '/')) continue;
        if (entry.isDirectory()) walk(path.join(dir, entry.name));
        else files.push(rel);
      }
    };
    walk(ROOT);
    return files;
  }
}

const files = gitFiles();
const findings = [];
const warnings = [];
let scanned = 0;

for (const rel of files) {
  if (SKIP_DIR.test(rel) || SKIP_FILE.test(rel) || BINARY.test(rel)) continue;
  const abs = path.join(ROOT, rel);
  let text;
  try {
    if (fs.statSync(abs).size > 5 * 1024 * 1024) continue;
    text = fs.readFileSync(abs, 'utf8');
  } catch {
    continue;
  }
  scanned++;
  const inTest = TEST_PATH.test(rel);
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (PLACEHOLDER.test(line)) continue;
    for (const { name, re } of PATTERNS) {
      re.lastIndex = 0;
      if (!re.test(line)) continue;
      if (name.startsWith('Azure') && !HEX_NEEDS_CONTEXT.test(line)) continue;
      const entry = { file: rel, line: i + 1, kind: name, sample: line.trim().slice(0, 120) };
      // Synthetic strings and test fixtures are reported for review but do not
      // fail the check; anything random-looking outside a test is a real error.
      if (SYNTHETIC.test(line)) warnings.push(entry);
      else if (inTest) warnings.push(entry);
      else findings.push(entry);
    }
  }
}

console.log(`Scanned ${scanned} file(s) across ${files.length} path(s).`);
if (warnings.length) {
  console.log(`\n${warnings.length} fixture(s) look like keys but are synthetic/test data (not blocking):`);
  for (const w of warnings.slice(0, 40)) console.log(`  ${w.file}:${w.line}  [${w.kind}]`);
  if (warnings.length > 40) console.log(`  …and ${warnings.length - 40} more`);
}

if (findings.length === 0) {
  console.log('\nNo secrets found.');
  process.exit(0);
}

console.error(`\nPotential secrets in ${findings.length} place(s):\n`);
for (const f of findings) {
  console.error(`  ${f.file}:${f.line}  [${f.kind}]`);
  console.error(`    ${f.sample}`);
}
console.error('\nRemove or move these into an untracked .env before pushing.');
process.exit(1);
