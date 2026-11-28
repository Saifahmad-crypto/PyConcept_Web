import { LearningProgress } from '../types';

const DEFAULT_WORKER_URL = 'https://pyverse-tutor-proxy.saif4hmad.workers.dev';

function getApiBase(): string {
  const configured = (import.meta.env.VITE_TUTOR_PROXY_URL || DEFAULT_WORKER_URL).trim();
  return configured.replace(/\/$/, '');
}

const SYNC_CODE_KEY = 'pyverse_cloud_sync_code';
const PLAYER_ID_KEY = 'pyverse_player_id';
const PLAYER_NAME_KEY = 'pyverse_player_name';

export interface LeaderboardEntry {
  playerId: string;
  name: string;
  xp: number;
  streak: number;
  lessonsDone: number;
  levelTitle: string;
  updatedAt: string;
}

export function getSavedSyncCode(): string {
  try {
    return localStorage.getItem(SYNC_CODE_KEY) || '';
  } catch {
    return '';
  }
}

export function setSavedSyncCode(code: string): void {
  try {
    localStorage.setItem(SYNC_CODE_KEY, code);
  } catch {
    // ignore storage errors
  }
}

export function getSavedPlayerName(): string {
  try {
    return localStorage.getItem(PLAYER_NAME_KEY) || '';
  } catch {
    return '';
  }
}

export function setSavedPlayerName(name: string): void {
  try {
    localStorage.setItem(PLAYER_NAME_KEY, name);
  } catch {
    // ignore storage errors
  }
}

export function getOrCreatePlayerId(): string {
  try {
    const existing = localStorage.getItem(PLAYER_ID_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
        : `pv_${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(PLAYER_ID_KEY, generated);
    return generated;
  } catch {
    return 'pv_guest';
  }
}

export async function saveCloudProgress(
  progress: LearningProgress,
  syncCode?: string,
  displayName?: string
): Promise<{ syncCode: string; updatedAt: string }> {
  const res = await fetch(`${getApiBase()}/api/sync/save`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      syncCode: syncCode || getSavedSyncCode() || undefined,
      displayName: displayName || getSavedPlayerName() || 'PyVerse Learner',
      progress,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || 'Failed to sync progress to cloud.');
  }
  if (data.syncCode) {
    setSavedSyncCode(data.syncCode);
  }
  return data;
}

export async function loadCloudProgress(
  code: string
): Promise<{ syncCode: string; displayName: string; progress: unknown; updatedAt: string }> {
  const res = await fetch(
    `${getApiBase()}/api/sync/load?code=${encodeURIComponent(code.trim())}`
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || 'Could not restore progress from that sync code.');
  }
  if (data.syncCode) {
    setSavedSyncCode(data.syncCode);
  }
  if (data.displayName) {
    setSavedPlayerName(data.displayName);
  }
  return data;
}

export async function fetchWeeklyLeaderboard(): Promise<{
  weekKey: string;
  entries: LeaderboardEntry[];
}> {
  const res = await fetch(`${getApiBase()}/api/leaderboard/top`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || 'Failed to load leaderboard.');
  }
  return data;
}

export async function submitLeaderboardScore(params: {
  name: string;
  xp: number;
  streak: number;
  lessonsDone: number;
  levelTitle: string;
}): Promise<{ weekKey: string; rank: number | null; entries: LeaderboardEntry[] }> {
  const playerId = getOrCreatePlayerId();
  setSavedPlayerName(params.name);
  const res = await fetch(`${getApiBase()}/api/leaderboard/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      playerId,
      ...params,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || 'Failed to submit leaderboard score.');
  }
  return data;
}
