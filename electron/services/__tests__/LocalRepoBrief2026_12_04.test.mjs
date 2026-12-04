// Local repo-brief builder: the app reads a GitHub repository itself and writes
// the brief with the user's own model, so Project Intel works with no Natively
// account.
//
// Runs as plain Node: the network and the model are injected, so this uses an
// in-memory tarball instead of GitHub and a stub model instead of a provider.
//
// Run: npm run build:electron && node --test electron/services/__tests__/LocalRepoBrief2026_12_04.test.mjs
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { Readable } from 'node:stream';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';

process.env.NATIVELY_TEST_USERDATA = fs.mkdtempSync(path.join(os.tmpdir(), 'local-repo-briefs-'));
const require = createRequire(import.meta.url);
const tarStream = require('tar-stream');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const dist = (p) => path.join(root, 'dist-electron/electron', p);
const load = async (p) => import(pathToFileURL(dist(p)).href);

const SHA = 'a'.repeat(40);

const FILES = {
  'src/server.ts': [
    "import express from 'express';",
    "import { getUser } from './userService';",
    'const app = express();',
    'export async function startServer(port: number) {',
    '  app.get("/api/users/:id", async (req, res) => {',
    '    const u = await getUser(req.params.id);',
    '    res.json(u);',
    '  });',
    '  app.listen(port);',
    '}',
    'export class Router {',
    '  handle(path: string) { return path; }',
    '}',
  ].join('\n'),
  'src/userService.ts': [
    'export interface User { id: string; name: string }',
    'const cache = new Map<string, User>();',
    'export async function getUser(id: string): Promise<User | null> {',
    '  if (cache.has(id)) return cache.get(id)!;',
    '  return null;',
    '}',
    'export function clearCache(): void { cache.clear(); }',
  ].join('\n'),
  'README.md': '# Demo\nA tiny users API.',
  'node_modules/junk/index.ts': 'export function shouldBeIgnored() {}',
  'assets/logo.png': 'not really a png but skipped by extension',
};

async function makeTarball(prefix = `demo-${SHA}`) {
  const pack = tarStream.pack();
  const chunks = [];
  pack.on('data', (c) => chunks.push(c));
  const done = new Promise((resolve, reject) => {
    pack.on('end', resolve);
    pack.on('error', reject);
  });
  for (const [name, text] of Object.entries(FILES)) {
    pack.entry({ name: `${prefix}/${name}` }, text);
  }
  pack.finalize();
  await done;
  return zlib.gzipSync(Buffer.concat(chunks));
}

const loadLocal = async () => load('services/repoBrief/localRepoBrief.js');
const loadClient = async () => load('services/repoBrief/repoBriefClient.js');
const loadLinks = async () => load('services/repoBrief/githubRepoLinks.js');

describe('local tarball reading and indexing', () => {
  test('reads only code files, skips node_modules and binaries, recovers the sha', async () => {
    const { readTarball } = await loadLocal();
    const buffer = await makeTarball();
    const { files, sha, codeFiles } = await readTarball(buffer);
    assert.equal(sha, SHA, 'sha comes from the codeload directory name');
    const paths = files.map((f) => f.path).sort();
    assert.deepEqual(paths, ['src/server.ts', 'src/userService.ts']);
    assert.ok(!paths.some((p) => p.includes('node_modules')), 'node_modules is skipped');
    assert.ok(!paths.some((p) => p.endsWith('.png')), 'binary extensions are skipped');
    assert.ok(codeFiles >= 2);
  });

  test('indexes functions, classes and routes with line numbers', async () => {
    const { readTarball, indexRepo } = await loadLocal();
    const { files } = await readTarball(await makeTarball());
    const { index } = indexRepo(files);
    const names = index.symbols.map((s) => s.name);
    assert.ok(names.includes('startServer'), 'exported function is indexed');
    assert.ok(names.includes('getUser'), 'service function is indexed');
    assert.ok(names.includes('clearCache'));
    assert.ok(index.symbols.some((s) => s.kind === 'class' && s.name === 'Router'));
    const getUser = index.symbols.find((s) => s.name === 'getUser');
    assert.equal(getUser.path, 'src/userService.ts');
    assert.ok(getUser.start >= 1 && getUser.end >= getUser.start);
    assert.ok(index.routes.some((r) => r.method === 'GET' && r.path === '/api/users/:id'), 'express route is detected');
  });
});

describe('brief text satisfies the context builder', () => {
  test('deterministic brief parses into an overview and units', async () => {
    const { readTarball, indexRepo, deterministicBrief } = await loadLocal();
    const { files } = await readTarball(await makeTarball());
    const indexed = indexRepo(files);
    const brief = deterministicBrief('demo/repo', indexed);
    assert.match(brief, /^## Overview/m);
    assert.match(brief, /## Key functions/);
    assert.ok(brief.includes('getUser'));
    const { briefUnits } = await load('services/repoBrief/repoBriefContext.js');
    const parsed = briefUnits(brief);
    assert.ok(parsed.overview.length > 10, 'an Overview section is found');
    assert.ok(parsed.units.length > 0, 'bullets become answerable units');
  });

  test('a question about the code selects the brief', async () => {
    const { readTarball, indexRepo, deterministicBrief } = await loadLocal();
    const { files, sha } = await readTarball(await makeTarball());
    const indexed = indexRepo(files);
    const result = {
      repo: { owner: 'demo', name: 'repo', sha },
      tier: 'small',
      coverage: { codeFiles: files.length, fetchedFiles: files.length },
      brief: deterministicBrief('demo/repo', indexed),
      index: indexed.index,
      citations: files.length,
      rawBaseUrl: `https://raw.githubusercontent.com/demo/repo/${sha}/`,
      generatedAt: new Date().toISOString(),
    };
    const { selectRepoContext } = await load('services/repoBrief/repoBriefContext.js');
    const { text } = selectRepoContext('How does getUser work in your project?', [
      { entry: { key: 'demo/repo', owner: 'demo', repo: 'repo' }, result },
    ]);
    assert.ok(text.length > 0, 'the repository is matched');
    assert.ok(/getUser|userService/.test(text), 'the matching function is in the context');
  });
});

describe('local client', () => {
  test('request() then status() reaches ready with a usable result', async () => {
    const { createLocalRepoBriefClient } = await loadLocal();
    const tarball = await makeTarball();
    let posted = null;
    const client = createLocalRepoBriefClient({
      fetchImpl: async (url) => {
        posted = String(url);
        return new Response(tarball, { status: 200 });
      },
      generate: async () => [
        '## Overview',
        'A tiny users API built with Express and TypeScript.',
        '',
        '## Key functions',
        '- `getUser` â€” looks a user up by id, cache first â€” src/userService.ts:3',
        '- `startServer` â€” wires routes and listens â€” src/server.ts:4',
      ].join('\n'),
      maxDigestChars: 4000,
    });
    const job = await client.request('github.com/demo/repo');
    assert.ok(posted.includes('codeload.github.com/demo/repo/tar.gz/HEAD'));
    assert.equal(job.status, 'running');

    // The build runs in the background; poll like the manager does.
    let snap = job;
    for (let i = 0; i < 200 && snap.status !== 'ready' && snap.status !== 'failed'; i++) {
      await new Promise((r) => setTimeout(r, 25));
      snap = await client.status(job.id);
    }
    assert.equal(snap.status, 'ready', `unexpected status ${snap.status} ${JSON.stringify(snap.error || '')}`);
    assert.equal(snap.result.repo.sha, SHA);
    assert.equal(snap.result.rawBaseUrl, `https://raw.githubusercontent.com/demo/repo/${SHA}/`);
    assert.match(snap.result.brief, /getUser/);
    assert.ok(snap.result.index.symbols.length > 0);
  });

  test('a bad url is refused before any network call', async () => {
    const { createLocalRepoBriefClient } = await loadLocal();
    let called = false;
    const client = createLocalRepoBriefClient({
      fetchImpl: async () => { called = true; return new Response('', { status: 200 }); },
    });
    await assert.rejects(() => client.request('https://example.com/not/github'));
    assert.equal(called, false);
  });

  test('a 404 surfaces as repo_not_found', async () => {
    const { createLocalRepoBriefClient } = await loadLocal();
    const client = createLocalRepoBriefClient({
      fetchImpl: async () => new Response('not found', { status: 404 }),
    });
    const job = await client.request('github.com/demo/missing');
    let snap = job;
    for (let i = 0; i < 200 && snap.status !== 'failed'; i++) {
      await new Promise((r) => setTimeout(r, 25));
      snap = await client.status(job.id);
    }
    assert.equal(snap.status, 'failed');
    assert.equal(snap.error.code, 'repo_not_found');
  });

  test('falls back to the deterministic brief when the model fails', async () => {
    const { createLocalRepoBriefClient } = await loadLocal();
    const client = createLocalRepoBriefClient({
      fetchImpl: async () => new Response(await makeTarball(), { status: 200 }),
      generate: async () => { throw new Error('no provider configured'); },
    });
    const job = await client.request('github.com/demo/repo');
    let snap = job;
    for (let i = 0; i < 200 && snap.status !== 'ready' && snap.status !== 'failed'; i++) {
      await new Promise((r) => setTimeout(r, 25));
      snap = await client.status(job.id);
    }
    assert.equal(snap.status, 'ready');
    assert.match(snap.result.brief, /^## Overview/m);
    assert.equal(snap.result.model, 'local');
  });
});

