import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { runPythonCode, tracePythonCode } from '../src/utils/pythonEngine';
import {
  TOPIC_BASICS_LESSONS,
  TOPIC_08_LESSONS,
  TOPIC_09_LESSONS,
  QUIZ_QUESTIONS,
  CODING_CHALLENGES,
} from '../src/data/curriculumData';

const WORKER_BASE = 'https://pyverse-tutor-proxy.saif4hmad.workers.dev';

async function main() {
  console.log('🧪 Running PyVerse Automated Smoke Tests...\n');

  // 1. Python Engine & Dry Run Tracer Tests
  const r1 = runPythonCode('x = 7\nif x > 5:\n    print("BIG")\nelse:\n    print("SMALL")');
  assert.equal(r1.success, true, 'Basic if/else should succeed');
  assert.equal(r1.output.trim(), 'BIG');

  const r2 = runPythonCode('name = input("Name:")\nprint(f"Hi {name}")', ['Saif']);
  assert.equal(r2.success, true, 'Interactive input() with stdin should succeed');
  assert.ok(r2.output.includes('Hi Saif'), 'Output should greet Saif');

  const r3 = runPythonCode('total = 0\nfor i in range(1, 5):\n    total += i\nprint(total)');
  assert.equal(r3.success, true, 'For loop sum should succeed');
  assert.equal(r3.output.trim(), '10');

  const rErr = runPythonCode('if True\n    print("oops")');
  assert.equal(rErr.success, false, 'Missing colon must produce syntax error');

  const trace = tracePythonCode('a = 2\na += 3\nprint(a)');
  assert.equal(trace.success, true, 'Dry run tracer should succeed');
  assert.ok(trace.steps.length >= 3, 'Dry run tracer should emit steps');
  console.log('✓ Python Engine & Dry Run Tracer: 5/5 passed');

  // 2. Curriculum Integrity Tests
  const allLessons = [...TOPIC_BASICS_LESSONS, ...TOPIC_08_LESSONS, ...TOPIC_09_LESSONS];
  const lessonIds = new Set(allLessons.map((l) => l.id));
  assert.equal(lessonIds.size, allLessons.length, 'Lesson IDs must be unique');

  for (const q of QUIZ_QUESTIONS) {
    assert.equal(q.options.length, 4, `Quiz ${q.id} must have 4 options`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4, `Quiz ${q.id} correctIndex out of range`);
  }
  assert.ok(CODING_CHALLENGES.length >= 60, 'Expected 60+ coding challenges');
  console.log(`✓ Curriculum Integrity: ${allLessons.length} lessons, ${QUIZ_QUESTIONS.length} quizzes, ${CODING_CHALLENGES.length} challenges passed`);

  // 3. Production Build & SEO Files Check (if dist exists)
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    const requiredFiles = [
      'index.html',
      'sitemap.xml',
      'robots.txt',
      'og-image.webp',
      'google0aadc05e68cc6d47.html',
    ];
    for (const file of requiredFiles) {
      assert.ok(fs.existsSync(path.join(distDir, file)), `Missing dist/${file}`);
    }
    console.log('✓ Production dist/ & SEO Assets: 5/5 present');
  } else {
    console.log('⚠ dist/ not found (run npm run build first to verify dist assets)');
  }

  // 4. Live Cloudflare Worker Smoke Checks
  const headers = { 'User-Agent': 'PyVerse-SmokeTest/1.0', Origin: 'https://saifahmad-crypto.github.io' };
  const healthRes = await fetch(`${WORKER_BASE}/api/tutor/health`, { headers });
  assert.equal(healthRes.status, 200, 'Worker /api/tutor/health must return 200');
  const healthJson = (await healthRes.json()) as { configured?: boolean; kvConnected?: boolean };
  assert.equal(healthJson.configured, true, 'GEMINI_API_KEY must be configured');
  assert.equal(healthJson.kvConnected, true, 'PYVERSE_DATA KV must be connected');

  const lbRes = await fetch(`${WORKER_BASE}/api/leaderboard/top`, { headers });
  assert.equal(lbRes.status, 200, 'Leaderboard endpoint must return 200');

  const adminUnauthRes = await fetch(`${WORKER_BASE}/api/admin/overview`, { headers });
  assert.equal(adminUnauthRes.status, 401, 'Admin overview without token must return 401');

  console.log('✓ Live Cloudflare Worker (Health, KV, Leaderboard, Admin Auth Gate): 3/3 passed');
  console.log('\n🎉 ALL SMOKE TESTS PASSED!');
}

main().catch((err) => {
  console.error('❌ Smoke test failed:', err);
  process.exit(1);
});
