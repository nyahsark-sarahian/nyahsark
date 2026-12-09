import {spawnSync} from 'node:child_process';
import {readdirSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP_DIRS = new Set([
  '.git', '.local', '.wrangler', 'apps', 'node_modules', 'coverage',
  'dist', 'build', 'test-results', '__pycache__'
]);
const SOURCE_EXT = new Set(['.js', '.mjs', '.cjs']);
const SCAN_EXT = new Set(['.js', '.mjs', '.cjs', '.html', '.yml', '.yaml', '.json', '.jsonc', '.md', '.sql', '.py', '.toml', '.txt', '.css']);
const FIXTURE = /forbidden|example|placeholder|dummy|unit_only|not_a_real|replace|preview_test/i;
const LIVE_SECRET = /\b(?:sk|rk|pk)_live_([A-Za-z0-9_]+)/g;

export function scanSourceText(text) {
  const findings = [];
  if (typeof text !== 'string' || !text) return findings;
  for (const match of text.matchAll(LIVE_SECRET)) {
    if (FIXTURE.test(match[1])) continue;
    findings.push(match[0]);
  }
  return findings;
}

function walk(dir, files, {extensions}) {
  let entries;
  try { entries = readdirSync(dir, {withFileTypes: true}); }
  catch { return; }
  for (const entry of entries) {
    if (entry.name.startsWith('.') && entry.name !== '.github' && entry.name !== '.gitattributes') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(full, files, {extensions});
      continue;
    }
    if (extensions.has(path.extname(entry.name))) files.push(full);
  }
}

function listFiles(extensions) {
  const files = [];
  walk(ROOT, files, {extensions});
  return files;
}

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}

export function checkSyntax() {
  const files = listFiles(SOURCE_EXT);
  let failed = 0;
  for (const file of files) {
    const result = spawnSync(process.execPath, ['--check', file], {encoding: 'utf8'});
    if (result.status !== 0) {
      failed += 1;
      fail(`syntax: ${path.relative(ROOT, file)}\n${result.stderr || result.stdout}`);
    }
  }
  if (!failed) process.stdout.write(`syntax: ${files.length} files ok\n`);
  return failed === 0;
}

export function scanSecrets() {
  const files = listFiles(SCAN_EXT);
  const hits = [];
  for (const file of files) {
    let text = '';
    try { text = readFileSync(file, 'utf8'); }
    catch { continue; }
    for (const finding of scanSourceText(text)) {
      hits.push(`${path.relative(ROOT, file)}: ${finding}`);
    }
  }
  if (hits.length) {
    fail(`secrets: ${hits.length} live-looking value(s)\n${hits.join('\n')}`);
    return false;
  }
  process.stdout.write(`secrets: ${files.length} files ok\n`);
  return true;
}

export function diffCheck() {
  const result = spawnSync('git', ['diff', '--check'], {cwd: ROOT, encoding: 'utf8'});
  if (result.status !== 0) {
    fail(`git diff --check\n${result.stdout || ''}${result.stderr || ''}`);
    return false;
  }
  process.stdout.write('git diff --check ok\n');
  return true;
}

export async function runQuality(jobs = ['syntax', 'secrets', 'diff-check']) {
  const sha = spawnSync('git', ['rev-parse', 'HEAD'], {cwd: ROOT, encoding: 'utf8'}).stdout.trim();
  process.stdout.write(`quality evidence sha=${sha || 'uncommitted'}\n`);
  const runners = {
    syntax: checkSyntax,
    secrets: scanSecrets,
    'diff-check': diffCheck
  };
  let ok = true;
  for (const job of jobs) {
    const run = runners[job];
    if (!run) {
      fail(`unknown quality job: ${job}`);
      ok = false;
      continue;
    }
    ok = run() && ok;
  }
  return ok;
}

function invokedDirectly() {
  const argvPath = process.argv[1];
  if (!argvPath) return false;
  try {
    return path.normalize(fileURLToPath(import.meta.url)) === path.normalize(path.resolve(argvPath));
  } catch {
    return false;
  }
}

if (invokedDirectly()) {
  const jobs = process.argv.slice(2).filter((arg) => !arg.startsWith('-'));
  runQuality(jobs.length ? jobs : undefined).then((ok) => {
    if (!ok) process.exit(process.exitCode || 1);
  });
}
