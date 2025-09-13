#!/usr/bin/env node
// tools/verify_diff.mjs
import { execSync } from 'node:child_process';

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const MODEL = process.env.AI_MODEL || 'qwen-coder-3b-local';

let diff = '';
try {
  diff = execSync('git diff --staged --unified=0 --no-color', { encoding: 'utf8' }).trim();
  if (!diff) diff = execSync('git diff --unified=0 --no-color', { encoding: 'utf8' }).trim();
} catch (e) {
  console.error('Failed to run git diff. Ensure git is installed and this is a git repo.');
  process.exit(2);
}
if (!diff) {
  console.log('No changes to verify.');
  process.exit(0);
}

const prompt = `You are a strict code auditor for a Daily Check & Preventive web app (Laravel 10 + Vue 3).
Checklist: SECURITY (auth/role, FormRequest, mass assignment, CSRF, signature storage),
DATA (FK/index/nullability), QUALITY (error handling, typing, tests),
FRONTEND (guard role, XSS).
Audit this DIFF and return VALID JSON ONLY:
{"pass": true|false, "findings":[{"file":"","line":0,"severity":"info|warn|error","rule":"","message":"","suggest_fix":""}]}
FAIL if any severity "error".
===
DIFF:
${diff}
`;

const res = await fetch(`${OLLAMA_URL}/api/generate`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    model: MODEL,
    prompt,
    stream: false,
    options: { temperature: 0.1, num_ctx: 4096 }
  })
});
if (!res.ok) {
  console.error('Ollama error:', res.status, res.statusText);
  process.exit(2);
}
const data = await res.json();

let result;
try {
  const first = data.response.indexOf('{');
  const last = data.response.lastIndexOf('}');
  result = JSON.parse(data.response.slice(first, last + 1));
} catch (e) {
  console.error('Model did not return valid JSON. Raw response:\n', data.response);
  process.exit(3);
}

console.log('AI Verify (diff):');
for (const f of (result.findings || [])) {
  console.log(`- [${(f.severity||'').toUpperCase()}] ${f.file||''}:${f.line} ${f.rule||''} — ${f.message||''}`);
  if (f.suggest_fix) console.log(`  fix: ${f.suggest_fix}`);
}
if (result.pass === false || (result.findings||[]).some(f => (f.severity||'').toLowerCase()==='error')) {
  console.log('\nResult: FAIL');
  process.exit(1);
}
console.log('\nResult: PASS');
