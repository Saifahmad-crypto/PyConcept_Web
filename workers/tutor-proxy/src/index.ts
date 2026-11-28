interface KVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
  list(options?: { prefix?: string; limit?: number }): Promise<{ keys: Array<{ name: string }> }>;
}

export interface Env {
  GEMINI_API_KEY: string;
  GEMINI_MODEL?: string;
  ALLOWED_ORIGIN?: string;
  RATE_LIMIT_MAX?: string;
  RATE_LIMIT_WINDOW_MS?: string;
  PYVERSE_DATA?: KVNamespace;
  ADMIN_PASSCODE?: string;
  ADMIN_TOKEN_SECRET?: string;
}

const adminLoginBuckets = new Map<string, number[]>();

function timingSafeEqualStr(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) {
    diff |= ab[i] ^ bb[i];
  }
  return diff === 0;
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): string {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  return atob(padded);
}

async function hmacSign(payloadB64: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payloadB64));
  return toBase64Url(new Uint8Array(sig));
}

async function createAdminToken(secret: string): Promise<string> {
  const payload = JSON.stringify({
    role: 'admin',
    exp: Date.now() + 24 * 60 * 60 * 1000,
  });
  const payloadB64 = toBase64Url(new TextEncoder().encode(payload));
  const sig = await hmacSign(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

async function verifyAdminToken(request: Request, env: Env): Promise<boolean> {
  const secret = (env.ADMIN_TOKEN_SECRET || '').trim();
  if (!secret) return false;
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return false;
  const token = auth.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  const expectedSig = await hmacSign(payloadB64, secret);
  if (!timingSafeEqualStr(sig, expectedSig)) return false;
  try {
    const parsed = JSON.parse(fromBase64Url(payloadB64)) as { role?: string; exp?: number };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

interface LeaderboardEntry {
  playerId: string;
  name: string;
  xp: number;
  streak: number;
  lessonsDone: number;
  levelTitle: string;
  updatedAt: string;
}

function getISOWeekKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function generateSyncCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = (len: number) => {
    let out = '';
    const bytes = new Uint8Array(len);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < len; i++) {
      out += chars[bytes[i] % chars.length];
    }
    return out;
  };
  return `PV-${part(4)}-${part(4)}`;
}

function normalizeSyncCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 16);
}

const FALLBACK_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.1-flash-lite',
  'gemini-flash-latest',
];

const SYSTEM_INSTRUCTION = `You are PyVerse AI Tutor, an adaptive Python programming teacher.
Help students genuinely understand Python rather than simply giving them answers.
Use simple language, short examples, and step-by-step explanations.
In practice mode, give progressive hints before full solutions.`;

// In-memory sliding-window rate limiter per Worker isolate
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const prev = rateBuckets.get(ip) ?? [];
  const recent = prev.filter((ts) => now - ts < windowMs);
  if (recent.length >= maxRequests) {
    rateBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  return false;
}

function corsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get('Origin') || '*';
  const configured = env.ALLOWED_ORIGIN || '*';
  const allowOrigin =
    configured === '*' ||
    origin === configured ||
    origin.startsWith('http://localhost:') ||
    (origin.startsWith('https://') && origin.endsWith('.vercel.app'))
      ? origin
      : configured;

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    Vary: 'Origin',
  };
}

function jsonResponse(
  data: unknown,
  status: number,
  request: Request,
  env: Env
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(request, env),
    },
  });
}

function getCandidateModels(env: Env): string[] {
  const primary = (env.GEMINI_MODEL || '').trim();
  return Array.from(
    new Set(primary ? [primary, ...FALLBACK_MODELS] : FALLBACK_MODELS)
  );
}

async function callGeminiWithFallback(
  env: Env,
  endpointSuffix: string,
  payload: unknown
): Promise<globalThis.Response> {
  const models = getCandidateModels(env);
  const apiKey = (env.GEMINI_API_KEY || '').trim();
  let lastRes: globalThis.Response | null = null;

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:${endpointSuffix}?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      return res;
    }

    lastRes = res;
    if (res.status !== 503 && res.status !== 404 && res.status !== 429) {
      return res;
    }
  }

  return lastRes!;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: corsHeaders(request, env) });
      }

      const url = new URL(request.url);
      const path = url.pathname;

      if (path === '/api/tutor/health' && request.method === 'GET') {
        return jsonResponse(
          {
            configured: Boolean(env.GEMINI_API_KEY),
            model: env.GEMINI_MODEL || FALLBACK_MODELS[0],
            kvConnected: Boolean(env.PYVERSE_DATA),
          },
          200,
          request,
          env
        );
      }

      // ── Cloud Sync Endpoints (KV-backed cross-device backup) ────────────────
      if (path === '/api/sync/save' && request.method === 'POST') {
        if (!env.PYVERSE_DATA) {
          return jsonResponse({ message: 'Cloud storage is not bound.' }, 503, request, env);
        }
        const rawText = await request.text();
        if (rawText.length > 250_000) {
          return jsonResponse({ message: 'Payload too large (max 250KB).' }, 413, request, env);
        }
        const body = JSON.parse(rawText) as {
          syncCode?: string;
          displayName?: string;
          progress?: Record<string, unknown>;
        };
        if (!body.progress || typeof body.progress !== 'object') {
          return jsonResponse({ message: 'Valid progress object is required.' }, 400, request, env);
        }
        const code = body.syncCode && normalizeSyncCode(body.syncCode).length >= 6
          ? normalizeSyncCode(body.syncCode)
          : generateSyncCode();

        const record = {
          syncCode: code,
          displayName: String(body.displayName || 'PyVerse Learner').trim().slice(0, 24),
          progress: body.progress,
          updatedAt: new Date().toISOString(),
        };

        await env.PYVERSE_DATA.put(`sync:${code}`, JSON.stringify(record));
        return jsonResponse(
          { syncCode: code, updatedAt: record.updatedAt },
          200,
          request,
          env
        );
      }

      if (path === '/api/sync/load' && request.method === 'GET') {
        if (!env.PYVERSE_DATA) {
          return jsonResponse({ message: 'Cloud storage is not bound.' }, 503, request, env);
        }
        const rawCode = url.searchParams.get('code') || '';
        const code = normalizeSyncCode(rawCode);
        if (code.length < 6) {
          return jsonResponse({ message: 'Invalid sync code.' }, 400, request, env);
        }
        const stored = await env.PYVERSE_DATA.get(`sync:${code}`);
        if (!stored) {
          return jsonResponse({ message: 'No cloud backup found for this sync code.' }, 404, request, env);
        }
        return jsonResponse(JSON.parse(stored), 200, request, env);
      }

      // ── Weekly XP Leaderboard Endpoints ─────────────────────────────────────
      if (path === '/api/leaderboard/top' && request.method === 'GET') {
        if (!env.PYVERSE_DATA) {
          return jsonResponse({ weekKey: getISOWeekKey(), entries: [] }, 200, request, env);
        }
        const weekKey = getISOWeekKey();
        const raw = await env.PYVERSE_DATA.get(`lb:${weekKey}`);
        const entries: LeaderboardEntry[] = raw ? (JSON.parse(raw) as LeaderboardEntry[]) : [];
        return jsonResponse({ weekKey, entries: entries.slice(0, 25) }, 200, request, env);
      }

      if (path === '/api/leaderboard/submit' && request.method === 'POST') {
        if (!env.PYVERSE_DATA) {
          return jsonResponse({ message: 'Leaderboard storage is not bound.' }, 503, request, env);
        }
        const body = (await request.json()) as {
          playerId?: string;
          name?: string;
          xp?: number;
          streak?: number;
          lessonsDone?: number;
          levelTitle?: string;
        };
        const playerId = String(body.playerId || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
        const cleanName = String(body.name || 'PyVerse Coder').replace(/[<>]/g, '').trim().slice(0, 24) || 'PyVerse Coder';
        const xp = Math.max(0, Math.min(1_000_000, Math.floor(Number(body.xp || 0))));
        const streak = Math.max(0, Math.min(3650, Math.floor(Number(body.streak || 0))));
        const lessonsDone = Math.max(0, Math.min(500, Math.floor(Number(body.lessonsDone || 0))));
        const levelTitle = String(body.levelTitle || 'Explorer').replace(/[<>]/g, '').trim().slice(0, 28);

        if (!playerId) {
          return jsonResponse({ message: 'playerId is required.' }, 400, request, env);
        }

        const weekKey = getISOWeekKey();
        const kvKey = `lb:${weekKey}`;
        const raw = await env.PYVERSE_DATA.get(kvKey);
        const entries: LeaderboardEntry[] = raw ? (JSON.parse(raw) as LeaderboardEntry[]) : [];

        const nextEntry: LeaderboardEntry = {
          playerId,
          name: cleanName,
          xp,
          streak,
          lessonsDone,
          levelTitle,
          updatedAt: new Date().toISOString(),
        };

        const idx = entries.findIndex((e) => e.playerId === playerId);
        if (idx >= 0) {
          entries[idx] = nextEntry;
        } else {
          entries.push(nextEntry);
        }

        entries.sort((a, b) => {
          if (b.xp !== a.xp) return b.xp - a.xp;
          if (b.streak !== a.streak) return b.streak - a.streak;
          return b.lessonsDone - a.lessonsDone;
        });

        const top50 = entries.slice(0, 50);
        await env.PYVERSE_DATA.put(kvKey, JSON.stringify(top50), { expirationTtl: 60 * 60 * 24 * 35 });

        const rank = top50.findIndex((e) => e.playerId === playerId) + 1;
        return jsonResponse({ weekKey, rank: rank > 0 ? rank : null, entries: top50.slice(0, 25) }, 200, request, env);
      }

      // ── Public Site Announcement Endpoint ───────────────────────────────────
      if (path === '/api/site/announcement' && request.method === 'GET') {
        if (!env.PYVERSE_DATA) {
          return jsonResponse({ enabled: false, text: '' }, 200, request, env);
        }
        const raw = await env.PYVERSE_DATA.get('site:announcement');
        if (!raw) {
          return jsonResponse({ enabled: false, text: '' }, 200, request, env);
        }
        return jsonResponse(JSON.parse(raw), 200, request, env);
      }

      // ── Admin Portal Endpoints (HMAC Token Protected) ───────────────────────
      if (path === '/api/admin/login' && request.method === 'POST') {
        const passcode = (env.ADMIN_PASSCODE || '').trim();
        const tokenSecret = (env.ADMIN_TOKEN_SECRET || '').trim();
        if (!passcode || !tokenSecret) {
          return jsonResponse({ message: 'Admin secrets are not configured on Worker.' }, 503, request, env);
        }

        const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
        const now = Date.now();
        const prev = (adminLoginBuckets.get(ip) ?? []).filter((ts) => now - ts < 300_000);
        if (prev.length >= 6) {
          adminLoginBuckets.set(ip, prev);
          return jsonResponse({ message: 'Too many login attempts. Try again in 5 minutes.' }, 429, request, env);
        }

        const body = (await request.json()) as { passcode?: string };
        const inputCode = String(body.passcode || '').trim();
        if (!timingSafeEqualStr(inputCode, passcode)) {
          prev.push(now);
          adminLoginBuckets.set(ip, prev);
          return jsonResponse({ message: 'Invalid admin passcode.' }, 401, request, env);
        }

        const token = await createAdminToken(tokenSecret);
        return jsonResponse({ token, expiresInHours: 24 }, 200, request, env);
      }

      if (path.startsWith('/api/admin/')) {
        const isAuthed = await verifyAdminToken(request, env);
        if (!isAuthed) {
          return jsonResponse({ message: 'Unauthorized admin access.' }, 401, request, env);
        }

        if (path === '/api/admin/overview' && request.method === 'GET') {
          const weekKey = getISOWeekKey();
          const lbRaw = env.PYVERSE_DATA ? await env.PYVERSE_DATA.get(`lb:${weekKey}`) : null;
          const leaderboard: LeaderboardEntry[] = lbRaw ? (JSON.parse(lbRaw) as LeaderboardEntry[]) : [];
          const annRaw = env.PYVERSE_DATA ? await env.PYVERSE_DATA.get('site:announcement') : null;
          const announcement = annRaw ? JSON.parse(annRaw) : { enabled: false, text: '', tone: 'crimson' };

          let syncCount = 0;
          const syncRecords: Array<{ syncCode: string; displayName: string; xp: number; updatedAt: string }> = [];
          if (env.PYVERSE_DATA) {
            const listRes = await env.PYVERSE_DATA.list({ prefix: 'sync:', limit: 100 });
            syncCount = listRes.keys.length;
            for (const k of listRes.keys.slice(0, 25)) {
              const rawRec = await env.PYVERSE_DATA.get(k.name);
              if (rawRec) {
                try {
                  const parsed = JSON.parse(rawRec) as {
                    syncCode?: string;
                    displayName?: string;
                    updatedAt?: string;
                    progress?: { xp?: number };
                  };
                  syncRecords.push({
                    syncCode: parsed.syncCode || k.name.replace('sync:', ''),
                    displayName: parsed.displayName || 'PyVerse Learner',
                    xp: Number(parsed.progress?.xp || 0),
                    updatedAt: parsed.updatedAt || '',
                  });
                } catch {
                  // skip malformed
                }
              }
            }
          }

          return jsonResponse(
            {
              health: {
                geminiConfigured: Boolean(env.GEMINI_API_KEY),
                model: env.GEMINI_MODEL || FALLBACK_MODELS[0],
                kvConnected: Boolean(env.PYVERSE_DATA),
              },
              weekKey,
              leaderboard,
              announcement,
              syncCount,
              syncRecords,
            },
            200,
            request,
            env
          );
        }

        if (path === '/api/admin/leaderboard/remove' && request.method === 'POST') {
          if (!env.PYVERSE_DATA) {
            return jsonResponse({ message: 'KV not bound.' }, 503, request, env);
          }
          const body = (await request.json()) as { playerId?: string };
          const targetId = String(body.playerId || '').trim();
          const weekKey = getISOWeekKey();
          const kvKey = `lb:${weekKey}`;
          const raw = await env.PYVERSE_DATA.get(kvKey);
          const entries: LeaderboardEntry[] = raw ? (JSON.parse(raw) as LeaderboardEntry[]) : [];
          const filtered = entries.filter((e) => e.playerId !== targetId);
          await env.PYVERSE_DATA.put(kvKey, JSON.stringify(filtered), { expirationTtl: 60 * 60 * 24 * 35 });
          return jsonResponse({ leaderboard: filtered }, 200, request, env);
        }

        if (path === '/api/admin/sync/delete' && request.method === 'POST') {
          if (!env.PYVERSE_DATA) {
            return jsonResponse({ message: 'KV not bound.' }, 503, request, env);
          }
          const body = (await request.json()) as { syncCode?: string };
          const code = normalizeSyncCode(String(body.syncCode || ''));
          if (code.length < 6) {
            return jsonResponse({ message: 'Invalid syncCode.' }, 400, request, env);
          }
          await env.PYVERSE_DATA.delete(`sync:${code}`);
          return jsonResponse({ deleted: code }, 200, request, env);
        }

        if (path === '/api/admin/announcement' && request.method === 'POST') {
          if (!env.PYVERSE_DATA) {
            return jsonResponse({ message: 'KV not bound.' }, 503, request, env);
          }
          const body = (await request.json()) as {
            enabled?: boolean;
            text?: string;
            tone?: 'crimson' | 'emerald' | 'amber';
          };
          const record = {
            enabled: Boolean(body.enabled),
            text: String(body.text || '').replace(/[<>]/g, '').trim().slice(0, 180),
            tone: body.tone === 'emerald' || body.tone === 'amber' ? body.tone : 'crimson',
            updatedAt: new Date().toISOString(),
          };
          await env.PYVERSE_DATA.put('site:announcement', JSON.stringify(record));
          return jsonResponse({ announcement: record }, 200, request, env);
        }
      }

      if (!env.GEMINI_API_KEY) {
        return jsonResponse(
          {
            code: 'API_KEY_MISSING',
            message: 'GEMINI_API_KEY secret is not configured on the Cloudflare Worker.',
          },
          503,
          request,
          env
        );
      }

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const maxReq = Number(env.RATE_LIMIT_MAX || '20');
    const windowMs = Number(env.RATE_LIMIT_WINDOW_MS || '60000');

    if (isRateLimited(ip, maxReq, windowMs)) {
      return jsonResponse(
        {
          code: 'RATE_LIMIT',
          message: 'Too many requests. Please wait a minute before trying again.',
        },
        429,
        request,
        env
      );
    }

    if (path === '/api/tutor/stream' && request.method === 'POST') {
      const body = (await request.json()) as {
        messages?: Array<{ role: string; content: string }>;
        mode?: string;
        learnerContext?: Record<string, unknown>;
        simulatorContext?: Record<string, unknown> | null;
      };

      const messages = Array.isArray(body.messages) ? body.messages.slice(-14) : [];
      if (messages.length === 0) {
        return jsonResponse({ message: 'Messages array is required.' }, 400, request, env);
      }

      const contents = messages.map((m, idx) => {
        const text = String(m.content || '').slice(0, 8000);
        const finalText =
          idx === messages.length - 1
            ? `[MODE: ${body.mode || 'explain'}]\n[CONTEXT: ${JSON.stringify(
                body.learnerContext || {}
              )}]\n${
                body.simulatorContext
                  ? `[SIMULATOR: ${JSON.stringify(body.simulatorContext)}]\n`
                  : ''
              }\n[STUDENT MESSAGE]:\n${text}`
            : text;

        return {
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: finalText }],
        };
      });

      const upstream = await callGeminiWithFallback(env, 'streamGenerateContent', {
        systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents,
      });

      if (!upstream.ok || !upstream.body) {
        return jsonResponse(
          { message: 'Unable to reach Gemini right now. Please try again shortly.' },
          upstream.status || 502,
          request,
          env
        );
      }

      // Gemini streamGenerateContent without alt=sse returns a JSON array stream;
      // use alt=sse or parse JSON response cleanly and emit PyVerse SSE events.
      const text = await upstream.text();
      let combined = '';
      try {
        const arr = JSON.parse(text) as Array<{
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        }>;
        for (const item of arr) {
          for (const part of item.candidates?.[0]?.content?.parts ?? []) {
            if (part.text) combined += part.text;
          }
        }
      } catch {
        combined = text;
      }

      const sseBody = `data: ${JSON.stringify({ type: 'chunk', text: combined })}\n\ndata: ${JSON.stringify({ type: 'done' })}\n\n`;
      return new Response(sseBody, {
        status: 200,
        headers: {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache',
          ...corsHeaders(request, env),
        },
      });
    }

    if (
      (path === '/api/tutor/practice' || path === '/api/tutor/quiz') &&
      request.method === 'POST'
    ) {
      const body = (await request.json()) as {
        learnerContext?: Record<string, unknown>;
        focusRequest?: string;
        difficultyAdjustment?: string;
      };

      const isPractice = path === '/api/tutor/practice';
      const prompt = isPractice
        ? `Generate ONE beginner-friendly Python practice task as JSON with keys: title, concept, difficulty, problemStatement, expectedOutput, starterCode, hint1, hint2, hint3, solutionCode, solutionExplanation. Context: ${JSON.stringify(
            body
          )}`
        : `Generate ONE 4-option Python multiple-choice quiz question as JSON with keys: question, codeSnippet, options (4 strings), correctIndex (0..3), concept, difficulty, explanation, recommendedPractice. Context: ${JSON.stringify(
            body
          )}`;

      const upstream = await callGeminiWithFallback(env, 'generateContent', {
        systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' },
      });

      if (!upstream.ok) {
        return jsonResponse(
          { message: 'Could not generate response from Gemini.' },
          upstream.status || 502,
          request,
          env
        );
      }

      const raw = (await upstream.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const jsonText = raw.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsed = JSON.parse(jsonText);

      return jsonResponse(
        isPractice ? { question: parsed } : { quiz: parsed },
        200,
        request,
        env
      );
    }

      return jsonResponse({ message: 'Not found' }, 404, request, env);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return jsonResponse({ code: 'INTERNAL_ERROR', message: msg }, 500, request, env);
    }
  },
};
