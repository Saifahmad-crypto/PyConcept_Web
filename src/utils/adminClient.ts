import { LeaderboardEntry } from './cloudSync';

const DEFAULT_WORKER_URL = 'https://pyverse-tutor-proxy.saif4hmad.workers.dev';

function getApiBase(): string {
  const configured = (import.meta.env.VITE_TUTOR_PROXY_URL || DEFAULT_WORKER_URL).trim();
  return configured.replace(/\/$/, '');
}

const ADMIN_TOKEN_KEY = 'pyverse_admin_token_v1';

export interface SiteAnnouncement {
  enabled: boolean;
  text: string;
  tone?: 'crimson' | 'emerald' | 'amber';
  updatedAt?: string;
}

export interface AdminOverviewData {
  health: {
    geminiConfigured: boolean;
    model: string;
    kvConnected: boolean;
  };
  weekKey: string;
  leaderboard: LeaderboardEntry[];
  announcement: SiteAnnouncement;
  syncCount: number;
  syncRecords: Array<{
    syncCode: string;
    displayName: string;
    xp: number;
    updatedAt: string;
  }>;
}

export function getSavedAdminToken(): string {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setSavedAdminToken(token: string): void {
  try {
    if (token) sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    else sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // ignore
  }
}

export async function adminLogin(passcode: string): Promise<string> {
  const res = await fetch(`${getApiBase()}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  const data = await res.json();
  if (!res.ok || !data.token) {
    throw new Error(data?.message || 'Admin login failed.');
  }
  setSavedAdminToken(data.token);
  return data.token;
}

export async function fetchAdminOverview(token: string): Promise<AdminOverviewData> {
  const res = await fetch(`${getApiBase()}/api/admin/overview`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401) setSavedAdminToken('');
    throw new Error(data?.message || 'Failed to load admin overview.');
  }
  return data;
}

export async function removeLeaderboardEntry(
  token: string,
  playerId: string
): Promise<LeaderboardEntry[]> {
  const res = await fetch(`${getApiBase()}/api/admin/leaderboard/remove`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ playerId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.message || 'Failed to remove leaderboard entry.');
  return data.leaderboard || [];
}

export async function deleteSyncRecord(token: string, syncCode: string): Promise<void> {
  const res = await fetch(`${getApiBase()}/api/admin/sync/delete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ syncCode }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.message || 'Failed to delete sync record.');
}

export async function updateSiteAnnouncement(
  token: string,
  payload: SiteAnnouncement
): Promise<SiteAnnouncement> {
  const res = await fetch(`${getApiBase()}/api/admin/announcement`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.message || 'Failed to update announcement.');
  return data.announcement;
}

export async function fetchPublicAnnouncement(): Promise<SiteAnnouncement> {
  try {
    const res = await fetch(`${getApiBase()}/api/site/announcement`);
    if (!res.ok) return { enabled: false, text: '' };
    return (await res.json()) as SiteAnnouncement;
  } catch {
    return { enabled: false, text: '' };
  }
}
