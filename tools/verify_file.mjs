#!/usr/bin/env node
// tools/verify_file.mjs
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const MODEL = process.env.AI_MODEL || 'qwen-coder-3b-local';

const filePath = process.argv[2];
if (!filePath) {
  console.error('Usage: node tools/verify_file.mjs <absolute_or_relative_file_path>');
  process.exit(2);
}

let content = '';
try {
  content = await readFile(filePath, 'utf8');
} catch (e) {
  console.error('Cannot read file:', filePath, e.message);
  process.exit(2);
}

const prompt = `You are a code auditor for a Daily Check & Preventive web app (Laravel 10 + Vue 3).
Checklist: SECURITY (auth/role, FormRequest, mass assignment, CSRF, signature storage),
DATA (FK/index/nullability), QUALITY (error handling, typing, tests),
FRONTEND (guard role, XSS).
Audit this file and return VALID JSON ONLY:
{"pass": true|false, "findings":[{"line":0,"severity":"info|warn|error","rule":"","message":"","short_fix":""}]}
FAIL if any severity "error".
===
FILE NAME: ${basename(filePath)}
CONTENT:
${content}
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

console.log('AI Verify (file):', filePath);
for (const f of (result.findings || [])) {
  console.log(`- [${(f.severity||'').toUpperCase()}] line ${f.line} ${f.rule||''} — ${f.message||''}`);
  if (f.short_fix) console.log(`  fix: ${f.short_fix}`);
}
if (result.pass === false || (result.findings||[]).some(f => (f.severity||'').toLowerCase()==='error')) {
  console.log('\nResult: FAIL');
  process.exit(1);
}
console.log('\nResult: PASS');
