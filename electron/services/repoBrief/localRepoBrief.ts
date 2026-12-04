// A local repo-brief builder, so Project Intel works without an account.
//
// The upstream client (./repoBriefClient.ts) asks Natively's server to read the
// repository and write the brief, which needs a paid Natively key. That is the
// one premium surface a local unlock cannot reach, because the work happens on
// their side. This module does the same job on this device:
//
//   tarball from codeload → index files/symbols/routes → brief text (the user's
//   own model, with a deterministic fallback) → the same RepoBriefResult shape.
//
// It plugs into RepoBriefManager unchanged: `request()` returns a job at once
// and the work continues in the background, so `status()` reports the same
// stages the card already renders (fetching → mapping → writing).
//
// No platform branches. The network and the model are injected, so a test can
// run it with a fixture tarball and a stub model.

import { Readable } from 'stream';
import * as zlib from 'zlib';
import type { RepoBriefClient, RepoBriefJob, RepoBriefResult, RepoBriefIndexSymbol, RepoBriefRoute } from './repoBriefClient';
import { RepoBriefApiError } from './repoBriefClient';
import { parseGithubRepoUrl, canonicalRepoUrl, repoKey } from './githubRepoLinks';

interface TarEntryHeader {
  name: string;
  type: string;
  size?: number;
}
type TarExtract = NodeJS.ReadableStream & {
  on(event: 'entry', cb: (header: TarEntryHeader, stream: NodeJS.ReadableStream, next: () => void) => void): TarExtract;
  on(event: 'finish' | 'close', cb: () => void): TarExtract;
  on(event: 'error', cb: (e: Error) => void): TarExtract;
};

export interface LocalRepoBriefOptions {
  /** The user's model: (systemPrompt, context) → text. Absent or failing → a deterministic brief. */
  generate?: (systemPrompt: string, context: string) => Promise<string>;
  fetchImpl?: typeof fetch;
  /** Optional GitHub token, for a private-fork-heavy build or a higher allowance. */
  getGithubToken?: () => string | undefined;
  /** Hard cap on the code we read (whole repo, but bounded). */
  maxTotalBytes?: number;
  maxFileBytes?: number;
  maxFiles?: number;
  /** Characters of digest handed to the model. */
  maxDigestChars?: number;
  /** Give up on the model after this long and use the deterministic brief. */
  generateTimeoutMs?: number;
  now?: () => number;
}

/** Files that never carry an answerable symbol for an interview. */
const SKIP_DIR = /(^|\/)(?:node_modules|bower_components|vendor|third_party|\.git|\.hg|\.svn|dist|build|out|target|coverage|__pycache__|\.venv|venv|env|\.next|\.nuxt|\.svelte-kit|\.cache|\.idea|\.vscode|Pods|DerivedData|\.gradle|\.mvn)(\/|$)/i;
const SKIP_FILE = /(^|\/)(?:package-lock\.json|yarn\.lock|pnpm-lock\.yaml|Cargo\.lock|poetry\.lock|Gemfile\.lock|composer\.lock|\.DS_Store)$|\.(?:min\.js|min\.css|map|lock|png|jpe?g|gif|webp|bmp|ico|icns|svg|ttf|otf|woff2?|eot|mp3|mp4|wav|ogg|webm|mov|avi|zip|gz|tgz|bz2|xz|7z|rar|pdf|docx?|xlsx?|pptx?|onnx|gguf|pt|pth|bin|exe|dll|so|dylib|node|wasm|db|sqlite3?)$/i;

const LANG_BY_EXT: Record<string, string> = {
  ts: 'TypeScript', tsx: 'TypeScript', mts: 'TypeScript', cts: 'TypeScript',
  js: 'JavaScript', jsx: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript',
  py: 'Python', rb: 'Ruby', go: 'Go', rs: 'Rust', java: 'Java', kt: 'Kotlin', kts: 'Kotlin',
  cs: 'C#', cpp: 'C++', cc: 'C++', cxx: 'C++', hpp: 'C++', h: 'C', c: 'C',
  php: 'PHP', swift: 'Swift', scala: 'Scala', sh: 'Shell', bash: 'Shell', sql: 'SQL',
  ex: 'Elixir', exs: 'Elixir', dart: 'Dart', vue: 'Vue', svelte: 'Svelte',
};

const CODE_EXTS = new Set(Object.keys(LANG_BY_EXT));

function languageOf(path: string): string | undefined {
  const ext = path.split('.').pop()?.toLowerCase() ?? '';
  return LANG_BY_EXT[ext];
}

function isCodeFile(path: string): boolean {
  const ext = path.split('.').pop()?.toLowerCase() ?? '';
  return CODE_EXTS.has(ext);
}

interface ScannedFile {
  path: string;
  text: string;
  lines: number;
  language?: string;
}

interface SymbolHit {
  name: string;
  kind: string;
  path: string;
  start: number;
  end: number;
  qualified?: string;
}

/** Per-line definition matchers, by file extension. Order matters: earlier wins. */
const MATCHERS: Array<{ ext: string[]; re: RegExp; kind: string; nameGroup?: number }> = [
  { ext: ['ts', 'tsx', 'mts', 'cts', 'js', 'jsx', 'mjs', 'cjs'], re: /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)/, kind: 'function' },
  { ext: ['ts', 'tsx', 'mts', 'cts', 'js', 'jsx', 'mjs', 'cjs'], re: /^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/, kind: 'function' },
  { ext: ['ts', 'tsx', 'mts', 'cts', 'js', 'jsx', 'mjs', 'cjs'], re: /^\s*(?:export\s+)?(?:default\s+)?(?:abstract\s+)?class\s+([A-Za-z_$][\w$]*)/, kind: 'class' },
  { ext: ['ts', 'tsx', 'mts', 'cts', 'js', 'jsx', 'mjs', 'cjs'], re: /^\s*(?:export\s+)?(?:interface|type|enum)\s+([A-Za-z_$][\w$]*)/, kind: 'type' },
  { ext: ['py'], re: /^\s*(?:async\s+)?def\s+([A-Za-z_]\w*)/, kind: 'function' },
  { ext: ['py'], re: /^\s*class\s+([A-Za-z_]\w*)/, kind: 'class' },
  { ext: ['go'], re: /^func\s+(?:\([^)]*\)\s*)?([A-Za-z_]\w*)/, kind: 'function' },
  { ext: ['go'], re: /^type\s+([A-Za-z_]\w*)\s+(?:struct|interface)/, kind: 'type' },
  { ext: ['rs'], re: /^\s*(?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?fn\s+([A-Za-z_]\w*)/, kind: 'function' },
  { ext: ['rs'], re: /^\s*(?:pub(?:\([^)]*\))?\s+)?(?:struct|enum|trait)\s+([A-Za-z_]\w*)/, kind: 'type' },
  { ext: ['java', 'kt', 'kts', 'cs', 'scala'], re: /^\s*(?:@\w+\s+)*(?:public|private|protected|internal|static|final|abstract|open|data|sealed|partial|\s)*\b(?:class|interface|enum|record|object)\s+([A-Za-z_]\w*)/, kind: 'class' },
  { ext: ['java', 'kt', 'kts', 'cs', 'scala'], re: /^\s*(?:public|private|protected|internal|static|final|abstract|override|suspend|async|\s)+[\w<>\[\],.?]+\s+([A-Za-z_]\w*)\s*\(/, kind: 'method' },
  { ext: ['rb'], re: /^\s*def\s+(?:self\.)?([A-Za-z_]\w*[?!=]?)/, kind: 'function' },
  { ext: ['rb'], re: /^\s*(?:class|module)\s+([A-Z]\w*)/, kind: 'class' },
  { ext: ['php'], re: /^\s*(?:public|private|protected|static|\s)*function\s+([A-Za-z_]\w*)/, kind: 'function' },
  { ext: ['swift'], re: /^\s*(?:public|private|internal|open|\s)*func\s+([A-Za-z_]\w*)/, kind: 'function' },
  { ext: ['swift'], re: /^\s*(?:public|private|internal|open|\s)*(?:class|struct|enum|protocol)\s+([A-Za-z_]\w*)/, kind: 'type' },
];

const ROUTE_MATCHERS: Array<{ ext: string[]; re: RegExp; kind: 'express' | 'decorator' }> = [
  { ext: ['ts', 'tsx', 'js', 'jsx', 'mjs', 'cjs'], re: /(?:app|router|server)\.(get|post|put|patch|delete|all|use)\s*\(\s*['"`]([^'"`]+)['"`]/, kind: 'express' },
  { ext: ['ts', 'tsx', 'js', 'jsx', 'mjs', 'cjs'], re: /@(?:Get|Post|Put|Patch|Delete|Controller|Route)\s*\(\s*['"`]([^'"`]*)['"`]/, kind: 'decorator' },
  { ext: ['py'], re: /@(?:app|router|blueprint)\.(get|post|put|patch|delete|route)\s*\(\s*['"]([^'"]+)['"]/, kind: 'decorator' },
];

function symbolsIn(file: ScannedFile): SymbolHit[] {
  const ext = (file.path.split('.').pop() || '').toLowerCase();
  const lines = file.text.split('\n');
  const hits: SymbolHit[] = [];
  // Track the current class/module so a method can be qualified ("Class.method").
  let currentClass: string | null = null;
  let classIndent = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.length > 400) continue; // minified/one-line blobs
    const matchers = MATCHERS.filter((m) => m.ext.includes(ext));
    let matched = false;
    for (const m of matchers) {
      const r = m.re.exec(line);
      if (!r) continue;
      const name = r[1];
      if (!name || name.length > 80) continue;
      const indent = line.length - line.trimStart().length;
      if (m.kind === 'class' || m.kind === 'type') { currentClass = name; classIndent = indent; }
      hits.push({
        name,
        kind: m.kind,
        path: file.path,
        start: i + 1,
        end: i + 1,
        ...(m.kind === 'method' && currentClass ? { qualified: `${currentClass}.${name}` } : {}),
      });
      matched = true;
      break;
    }
    if (!matched && currentClass && line.trim() && (line.length - line.trimStart().length) <= classIndent) {
      currentClass = null;
    }
  }
  // Approximate each symbol's end as the line before the next symbol in the file.
  const byLine = new Map<number, SymbolHit>();
  for (const h of hits) byLine.set(h.start, h);
  const starts = hits.map((h) => h.start).sort((a, b) => a - b);
  for (let i = 0; i < hits.length; i++) {
    const h = hits.find((x) => x.start === starts[i])!;
    const nextStart = starts[i + 1] ?? (lines.length + 1);
    h.end = Math.max(h.start, Math.min(nextStart - 1, h.start + 79));
  }
  return hits;
}

function routesIn(file: ScannedFile): RepoBriefRoute[] {
  const ext = (file.path.split('.').pop() || '').toLowerCase();
  const out: RepoBriefRoute[] = [];
  const lines = file.text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.length > 400) continue;
    for (const m of ROUTE_MATCHERS) {
      if (!m.ext.includes(ext)) continue;
      const r = m.re.exec(line);
      if (!r) continue;
      if (m.kind === 'express') {
        out.push({ method: r[1].toUpperCase(), path: r[2], file: file.path, line: i + 1 });
      } else if (ext === 'py') {
        out.push({ method: r[1].toUpperCase(), path: r[2], file: file.path, line: i + 1 });
      } else {
        out.push({ path: r[1] || '/', file: file.path, line: i + 1 });
      }
      break;
    }
  }
  return out;
}

/** How much a file matters for an interview answer: entrypoints and src/ first. */
function fileScore(file: ScannedFile, symbols: number): number {
  const p = file.path.toLowerCase();
  let s = symbols * 3;
  if (/(^|\/)(index|main|app|server|routes?|api|handler|controller|service|core|lib)\.[a-z]+$/.test(p)) s += 12;
  if (/\/(src|app|lib|core|api|server|services?)\//.test(p)) s += 6;
  if (/\/(test|spec|__tests__|fixtures?|mocks?)\//.test(p)) s -= 10;
  s += Math.max(0, 8 - p.split('/').length); // shallower is more central
  return s;
}

function filterPath(name: string): boolean {
  return !SKIP_DIR.test(name) && !SKIP_FILE.test(name);
}

/** Strip the "{repo}-{sha}/" prefix GitHub's codeload tarball puts on every entry. */
function tarballRoot(name: string): { root: string; inner: string; sha: string | null } | null {
  const i = name.indexOf('/');
  if (i <= 0) return null;
  const root = name.slice(0, i);
  const inner = name.slice(i + 1);
  const m = /-([0-9a-f]{40})$/i.exec(root);
  return { root, inner, sha: m ? m[1] : null };
}

/** Read the .tar.gz into code files, bounded in bytes and count. */
export async function readTarball(
  buffer: Buffer,
  opts: { maxTotalBytes?: number; maxFileBytes?: number; maxFiles?: number } = {},
): Promise<{ files: ScannedFile[]; sha: string | null; codeFiles: number }> {
  const maxTotal = opts.maxTotalBytes ?? 48 * 1024 * 1024;
  const maxFile = opts.maxFileBytes ?? 700 * 1024;
  const maxFiles = opts.maxFiles ?? 6000;
  const tar = require('tar-stream') as { extract: () => TarExtract };

  const files: ScannedFile[] = [];
  let sha: string | null = null;
  let total = 0;
  let codeFiles = 0;

  await new Promise<void>((resolve, reject) => {
    const ex = tar.extract();
    ex.on('entry', (header, stream, next) => {
      const isFile = header.type === 'file';
      const loc = tarballRoot(header.name);
      if (loc && !sha) sha = loc.sha;
      if (!isFile || !loc) { stream.resume(); return next(); }
      const inner = loc.inner;
      if (!filterPath(inner)) { stream.resume(); return next(); }
      if (!isCodeFile(inner)) { stream.resume(); return next(); }
      codeFiles++;
      if (files.length >= maxFiles || total >= maxTotal) { stream.resume(); return next(); }

      const chunks: Buffer[] = [];
      let size = 0;
      let skip = false;
      stream.on('data', (c: Buffer) => {
        size += c.length;
        if (size > maxFile) { skip = true; return; }
        chunks.push(c);
      });
      stream.on('end', () => {
        if (!skip) {
          const text = Buffer.concat(chunks).toString('utf8');
          // NUL bytes mean a binary the extension lied about.
          if (!text.includes('\u0000')) {
            total += text.length;
            files.push({ path: inner, text, lines: text.split('\n').length, language: languageOf(inner) });
          }
        }
        next();
      });
      stream.on('error', reject);
    });
    ex.on('finish', () => resolve());
    ex.on('close', () => resolve());
    ex.on('error', reject);
    Readable.from(buffer).pipe(zlib.createGunzip()).pipe(ex as any);
  });

  return { files, sha, codeFiles };
}

/** Build the symbol index, routes and per-file list. */
export function indexRepo(files: ScannedFile[]): {
  index: { files: Array<{ path: string; lines: number; language?: string }>; symbols: RepoBriefIndexSymbol[]; routes: RepoBriefRoute[] };
  ranked: Array<{ file: ScannedFile; symbols: SymbolHit[]; score: number }>;
} {
  const symbols: RepoBriefIndexSymbol[] = [];
  const routes: RepoBriefRoute[] = [];
  const ranked: Array<{ file: ScannedFile; symbols: SymbolHit[]; score: number }> = [];
  for (const file of files) {
    const syms = symbolsIn(file);
    for (const s of syms) symbols.push({ name: s.name, ...(s.qualified ? { qualified: s.qualified } : {}), kind: s.kind, path: s.path, start: s.start, end: s.end });
    routes.push(...routesIn(file));
    ranked.push({ file, symbols: syms, score: fileScore(file, syms.length) });
  }
  ranked.sort((a, b) => b.score - a.score);
  return {
    index: {
      files: files.map((f) => ({ path: f.path, lines: f.lines, ...(f.language ? { language: f.language } : {}) })),
      symbols,
      routes,
    },
    ranked,
  };
}

/** The digest handed to the model: bounded, highest-value files first. */
export function buildDigest(
  repoLabel: string,
  ranked: Array<{ file: ScannedFile; symbols: SymbolHit[]; score: number }>,
  routes: RepoBriefRoute[],
  maxChars: number,
): string {
  const parts: string[] = [`Repository: ${repoLabel}`];
  parts.push('Files (highest value first; path — lines — functions):');
  let used = parts.join('\n').length;
  for (const { file, symbols } of ranked) {
    const fnList = symbols.slice(0, 14).map((s) => `${s.qualified || s.name}:${s.start}`).join(', ');
    const line = `- ${file.path} (${file.lines} lines${file.language ? `, ${file.language}` : ''})${fnList ? ` — ${fnList}` : ''}`;
    if (used + line.length > maxChars) break;
    parts.push(line);
    used += line.length + 1;
  }
  if (routes.length) {
    parts.push('', 'Routes:');
    for (const r of routes.slice(0, 40)) {
      const line = `- ${r.method ? r.method + ' ' : ''}${r.path || ''} (${r.file}:${r.line})`;
      if (used + line.length > maxChars) break;
      parts.push(line);
      used += line.length + 1;
    }
  }
  return parts.join('\n').slice(0, maxChars);
}

const BRIEF_SYSTEM_PROMPT = [
  'You write a concise engineering brief of a code repository, for a candidate who will be asked about it in a job interview.',
  'Use ONLY the facts in the context. Never invent files, functions or behaviour.',
  'Write Markdown in exactly this shape:',
  '',
  '## Overview',
  'Two to four sentences: what the project is, its stack, and the shape of its architecture.',
  '',
  '## Architecture',
  'A few `- ` bullets: each major area and what it is responsible for, with its path.',
  '',
  '## Key functions',
  '`- ` bullets, one per important function: `name` — what it does — path:line. Prefer entrypoints, request handlers, core logic and data models. 8-20 bullets.',
  '',
  '## Data and state',
  'A few `- ` bullets on the data model, storage and state it keeps, with paths where known.',
  '',
  '## Likely interview questions',
  '3-6 `- ` bullets of questions an interviewer would ask about THIS codebase, each with a one-line hint of what a good answer covers.',
  '',
  'Be specific. Cite real paths and line numbers from the context. No preamble, no closing remarks.',
].join('\n');

/** A brief generated mechanically from the index: always available, no model. */
export function deterministicBrief(
  repoLabel: string,
  indexed: ReturnType<typeof indexRepo>,
): string {
  const { index, ranked } = indexed;
  const langs = new Map<string, number>();
  for (const f of index.files) if (f.language) langs.set(f.language, (langs.get(f.language) ?? 0) + 1);
  const topLangs = [...langs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([l]) => l);
  const dirs = new Map<string, number>();
  for (const f of index.files) {
    const d = f.path.includes('/') ? f.path.slice(0, f.path.indexOf('/')) : '(root)';
    dirs.set(d, (dirs.get(d) ?? 0) + 1);
  }
  const topDirs = [...dirs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);

  const out: string[] = [];
  out.push('## Overview');
  out.push(
    `${repoLabel} has ${index.files.length} source files${topLangs.length ? `, mostly ${topLangs.join(', ')}` : ''}. `
    + `${index.symbols.length} functions and types were indexed${index.routes.length ? `, plus ${index.routes.length} routes` : ''}.`
  );
  out.push('', '## Architecture');
  for (const [d, n] of topDirs) out.push(`- ${d}/ — ${n} source file${n === 1 ? '' : 's'}`);
  out.push('', '## Key functions');
  let count = 0;
  for (const { file, symbols } of ranked) {
    for (const s of symbols) {
      if (count >= 20) break;
      out.push(`- \`${s.qualified || s.name}\` — ${s.kind} in ${file.path.split('/').slice(0, -1).join('/') || '.'}/ — ${s.path}:${s.start}`);
      count++;
    }
    if (count >= 20) break;
  }
  if (!count) out.push('- No function definitions were detected; the repository is mostly configuration or markup.');
  if (index.routes.length) {
    out.push('', '## Data and state');
    for (const r of index.routes.slice(0, 12)) out.push(`- ${r.method ? r.method + ' ' : ''}${r.path || ''} — ${r.file}:${r.line}`);
  }
  out.push('', '## Likely interview questions');
  out.push('- Walk me through the request flow from entrypoint to data.');
  out.push('- How is the code organised, and why?');
  out.push('- Where would this break first under load, and how would you fix it?');
  return out.join('\n');
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('generation timed out')), ms);
    (t as any).unref?.();
    p.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

export interface JobSnapshot {
  id: string;
  status: RepoBriefJob['status'];
  stage?: string | null;
  repo?: string;
  error?: { code: string; message: string };
  result?: RepoBriefResult;
}

/**
 * A RepoBriefClient that builds locally. Same interface as the upstream one, so
 * RepoBriefManager is unchanged.
 */
export function createLocalRepoBriefClient(opts: LocalRepoBriefOptions = {}): RepoBriefClient & { peekJob(id: string): JobSnapshot | undefined } {
  const fetchImpl = opts.fetchImpl ?? globalThis.fetch;
  const now = opts.now ?? Date.now;
  const jobs = new Map<string, JobSnapshot>();
  let seq = 0;
  const nextId = () => `local-${now().toString(36)}-${(seq++).toString(36)}`;

  async function download(canonical: string, owner: string, repo: string): Promise<Buffer> {
    const token = opts.getGithubToken?.();
    const url = `https://codeload.github.com/${owner}/${repo}/tar.gz/HEAD`;
    const res = await fetchImpl(url, {
      headers: { 'User-Agent': 'SoundBar-repo-brief', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      signal: AbortSignal.timeout(60_000),
    });
    if (res.status === 404) throw new RepoBriefApiError('repo_not_found', 'Repository not found. Is it public?', 404);
    if (res.status === 401 || res.status === 403) throw new RepoBriefApiError('repo_private', 'This repository is private. Only public repositories can be read', 403);
    if (!res.ok) throw new RepoBriefApiError(`http_${res.status}`, `GitHub returned HTTP ${res.status}`, res.status);
    const ab = await res.arrayBuffer();
    return Buffer.from(ab);
  }

  /**
   * The commit the tarball represents. The codeload directory is named after
   * the branch ("main", "master"), not the sha, so ask the API. Failing that,
   * "HEAD" still resolves in a raw.githubusercontent URL, so the live line
   * fetch keeps working — the header just shows "HEAD" instead of a hash.
   */
  async function resolveSha(owner: string, repo: string, fromTarball: string | null): Promise<string> {
    if (fromTarball) return fromTarball;
    const token = opts.getGithubToken?.();
    try {
      const res = await fetchImpl(`https://api.github.com/repos/${owner}/${repo}/commits/HEAD`, {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'SoundBar-repo-brief',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        signal: AbortSignal.timeout(15_000),
      });
      if (res.ok) {
        const data = await res.json() as { sha?: unknown };
        if (typeof data?.sha === 'string' && /^[0-9a-f]{40}$/i.test(data.sha)) return data.sha;
      }
    } catch {
      /* rate limited or offline: HEAD still works for raw reads */
    }
    return 'HEAD';
  }

  async function build(job: JobSnapshot, owner: string, repo: string, canonical: string): Promise<void> {
    try {
      job.status = 'running'; job.stage = 'fetching'; job.repo = `${owner}/${repo}`;
      const buffer = await download(canonical, owner, repo);

      job.stage = 'mapping';
      const { files, sha, codeFiles } = await readTarball(buffer, opts);
      if (!files.length) throw new RepoBriefApiError('no_source', 'No source files were found in this repository', 422);

      const indexed = indexRepo(files);
      const label = `${owner}/${repo}`;
      const commitSha = await resolveSha(owner, repo, sha);
      const tier: RepoBriefResult['tier'] = codeFiles <= 400 ? 'small' : codeFiles <= 4000 ? 'medium' : 'huge';

      job.stage = 'writing';
      let brief = '';
      if (opts.generate) {
        const digest = buildDigest(label, indexed.ranked, indexed.index.routes, opts.maxDigestChars ?? 18_000);
        try {
          const text = await withTimeout(opts.generate(BRIEF_SYSTEM_PROMPT, digest), opts.generateTimeoutMs ?? 120_000);
          if (text && text.trim().length > 120) brief = text.trim();
        } catch {
          // Model unavailable or slow: the deterministic brief still answers questions.
        }
      }
      if (!brief) brief = deterministicBrief(label, indexed);

      const result: RepoBriefResult = {
        repo: { owner, name: repo, sha: commitSha, url: canonical },
        tier,
        coverage: { codeFiles, fetchedFiles: files.length },
        brief,
        index: indexed.index,
        citations: Math.min(indexed.index.files.length, 40),
        rawBaseUrl: `https://raw.githubusercontent.com/${owner}/${repo}/${commitSha}/`,
        generatedAt: new Date(now()).toISOString(),
        model: opts.generate ? 'local' : 'index',
      };
      job.result = result;
      job.status = 'ready';
      job.stage = null;
    } catch (e: any) {
      const api = e instanceof RepoBriefApiError ? e : new RepoBriefApiError('build_failed', e?.message || 'Could not build the brief');
      job.status = 'failed';
      job.stage = null;
      job.error = { code: api.code, message: api.message };
    }
  }

  return {
    async request(url: string): Promise<RepoBriefJob> {
      const ref = parseGithubRepoUrl(url);
      if (!ref) throw new RepoBriefApiError('bad_url', 'Expected a link like github.com/owner/repo', 400);
      const id = nextId();
      const job: JobSnapshot = { id, status: 'running', stage: 'fetching', repo: repoKey(ref) };
      jobs.set(id, job);
      const canonical = canonicalRepoUrl(ref);
      // Not awaited: the manager polls status() for progress.
      void build(job, ref.owner, ref.repo, canonical);
      return { id, status: 'running', stage: job.stage ?? null, repo: job.repo } as RepoBriefJob;
    },
    async status(id: string): Promise<RepoBriefJob> {
      const job = jobs.get(id);
      if (!job) throw new RepoBriefApiError('job_not_found', 'This build is no longer in progress', 404);
      return { id: job.id, status: job.status, stage: job.stage ?? null, repo: job.repo, ...(job.error ? { error: job.error } : {}), ...(job.result ? { result: job.result } : {}) } as RepoBriefJob;
    },
    peekJob(id: string) { return jobs.get(id); },
  };
}
