import React, { useEffect, useState } from 'react';
import {
  Shield,
  Lock,
  LogOut,
  RefreshCw,
  Trash2,
  Megaphone,
  Trophy,
  Cloud,
  Cpu,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  AdminOverviewData,
  SiteAnnouncement,
  adminLogin,
  deleteSyncRecord,
  fetchAdminOverview,
  getSavedAdminToken,
  removeLeaderboardEntry,
  setSavedAdminToken,
  updateSiteAnnouncement,
} from '../utils/adminClient';

export const AdminPortalPage: React.FC = () => {
  const [token, setToken] = useState<string>(() => getSavedAdminToken());
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [annEnabled, setAnnEnabled] = useState(false);
  const [annText, setAnnText] = useState('');
  const [annTone, setAnnTone] = useState<'crimson' | 'emerald' | 'amber'>('crimson');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadOverview = async (activeToken: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const data = await fetchAdminOverview(activeToken);
      setOverview(data);
      setAnnEnabled(Boolean(data.announcement?.enabled));
      setAnnText(data.announcement?.text || '');
      setAnnTone(data.announcement?.tone || 'crimson');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Session expired.';
      setAuthError(msg);
      if (!getSavedAdminToken()) setToken('');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadOverview(token);
    }
  }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) return;
    setLoading(true);
    setAuthError(null);
    try {
      const tok = await adminLogin(passcode.trim());
      setPasscode('');
      setToken(tok);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid passcode.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setSavedAdminToken('');
    setToken('');
    setOverview(null);
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    setNotice(null);
    try {
      const payload: SiteAnnouncement = {
        enabled: annEnabled,
        text: annText.trim(),
        tone: annTone,
      };
      await updateSiteAnnouncement(token, payload);
      setNotice({ type: 'ok', text: 'Live announcement banner updated!' });
      await loadOverview(token);
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Update failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveLb = async (playerId: string, name: string) => {
    if (!token) return;
    setLoading(true);
    setNotice(null);
    try {
      const updated = await removeLeaderboardEntry(token, playerId);
      setOverview((prev) => (prev ? { ...prev, leaderboard: updated } : prev));
      setNotice({ type: 'ok', text: `Removed "${name}" from Weekly Leaderboard.` });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Remove failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSync = async (syncCode: string) => {
    if (!token) return;
    setLoading(true);
    setNotice(null);
    try {
      await deleteSyncRecord(token, syncCode);
      setNotice({ type: 'ok', text: `Deleted cloud backup ${syncCode}.` });
      await loadOverview(token);
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Delete failed.' });
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="mx-auto max-w-md py-12">
        <div className="rounded-2xl border border-[#3A1D1D] bg-[#120405] p-6 text-white shadow-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E10906]/40 bg-[#E10906]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#ff6b6b]">
            <Shield className="h-3.5 w-3.5" />
            PYVERSE ADMIN PORTAL
          </div>
          <h1 className="mt-3 font-display text-2xl font-extrabold">Admin Verification</h1>
          <p className="mt-1 text-xs text-[#9a8585]">
            Server-side HMAC verified access via Cloudflare Worker.
          </p>

          <form onSubmit={handleLogin} className="mt-5 space-y-3">
            <div>
              <label className="block font-mono text-[11px] uppercase text-[#9a8585]">
                Admin Passcode
              </label>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#8A8585]" />
                <input
                  type="password"
                  autoFocus
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter admin passcode..."
                  className="w-full rounded-xl border border-[#3a1a1a] bg-[#090101] py-2.5 pl-9 pr-3.5 font-mono text-sm text-white focus:border-[#E10906] focus:outline-none"
                />
              </div>
            </div>

            {authError && (
              <div className="flex items-center gap-2 rounded-xl bg-rose-500/15 px-3 py-2 text-xs text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !passcode.trim()}
              className="w-full rounded-xl bg-[#E10906] py-2.5 text-sm font-semibold text-white transition hover:bg-[#c40805] disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Unlock Admin Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E10906]/15 text-[#E10906]">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#100303] dark:text-white">
              PyVerse Admin Control Center
            </h1>
            <p className="text-xs text-[#8A8585]">
              Live moderation, site announcements & Cloudflare KV stats
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => loadOverview(token)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DFDF] dark:border-[#3a1a1a] px-3.5 py-2 text-xs font-semibold text-[#100303] dark:text-white hover:border-[#E10906]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600/15 px-3.5 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-600/25"
          >
            <LogOut className="h-3.5 w-3.5" />
            Lock / Logout
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium ${
            notice.type === 'ok'
              ? 'bg-emerald-500/15 text-emerald-500'
              : 'bg-rose-500/15 text-rose-500'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice.text}
        </div>
      )}

      {/* System Health Cards */}
      {overview && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] p-4">
            <div className="flex items-center gap-2 text-xs text-[#8A8585]">
              <Cpu className="h-4 w-4 text-emerald-500" />
              AI Tutor Engine
            </div>
            <div className="mt-1.5 font-mono text-sm font-bold text-[#100303] dark:text-white">
              {overview.health.geminiConfigured ? overview.health.model : 'Not Configured'}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] p-4">
            <div className="flex items-center gap-2 text-xs text-[#8A8585]">
              <Cloud className="h-4 w-4 text-sky-500" />
              Cloud Sync Backups
            </div>
            <div className="mt-1.5 font-mono text-xl font-bold text-[#100303] dark:text-white">
              {overview.syncCount}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] p-4">
            <div className="flex items-center gap-2 text-xs text-[#8A8585]">
              <Trophy className="h-4 w-4 text-amber-500" />
              Weekly Leaderboard ({overview.weekKey})
            </div>
            <div className="mt-1.5 font-mono text-xl font-bold text-[#100303] dark:text-white">
              {overview.leaderboard.length} players
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] p-4">
            <div className="flex items-center gap-2 text-xs text-[#8A8585]">
              <Megaphone className="h-4 w-4 text-[#E10906]" />
              Live Banner Status
            </div>
            <div className="mt-1.5 font-mono text-sm font-bold text-[#100303] dark:text-white">
              {overview.announcement?.enabled ? 'ACTIVE (Live)' : 'Hidden'}
            </div>
          </div>
        </div>
      )}

      {/* Announcement Banner Control */}
      <form
        onSubmit={handleSaveAnnouncement}
        className="rounded-2xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-[#E10906]" />
            <h2 className="font-display text-base font-bold text-[#100303] dark:text-white">
              Live Site Announcement Banner
            </h2>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#100303] dark:text-white">
            <input
              type="checkbox"
              checked={annEnabled}
              onChange={(e) => setAnnEnabled(e.target.checked)}
              className="h-4 w-4 accent-[#E10906]"
            />
            Show Banner on Website
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <input
            type="text"
            maxLength={180}
            value={annText}
            onChange={(e) => setAnnText(e.target.value)}
            placeholder="e.g. Sunday Python Live Challenge is LIVE now!"
            className="sm:col-span-3 rounded-xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#0f0303] px-3.5 py-2 text-xs text-[#100303] dark:text-white focus:border-[#E10906] focus:outline-none"
          />
          <select
            value={annTone}
            onChange={(e) => setAnnTone(e.target.value as 'crimson' | 'emerald' | 'amber')}
            className="rounded-xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#0f0303] px-3 py-2 text-xs text-[#100303] dark:text-white"
          >
            <option value="crimson">Crimson Theme</option>
            <option value="emerald">Emerald Theme</option>
            <option value="amber">Amber Theme</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-[#E10906] px-5 py-2 text-xs font-semibold text-white hover:bg-[#c40805]"
        >
          Save Announcement
        </button>
      </form>

      {/* Leaderboard Moderation & Cloud Sync List */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] p-5">
          <h2 className="font-display text-base font-bold text-[#100303] dark:text-white">
            Weekly Leaderboard Moderation
          </h2>
          <div className="mt-3 max-h-72 overflow-y-auto rounded-xl border border-[#E5DFDF] dark:border-[#2f1515]">
            {!overview || overview.leaderboard.length === 0 ? (
              <p className="p-4 text-center text-xs text-[#8A8585]">No entries this week.</p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E5DFDF] dark:border-[#2f1515] bg-[#FBF5F9] dark:bg-[#0f0303] font-mono text-[10px] text-[#8A8585]">
                  <tr>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2 text-right">XP</th>
                    <th className="px-3 py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DFDF] dark:divide-[#2a1214]">
                  {overview.leaderboard.map((entry) => (
                    <tr key={entry.playerId} className="text-[#100303] dark:text-white">
                      <td className="px-3 py-2">{entry.name}</td>
                      <td className="px-3 py-2 text-right font-mono font-bold text-[#E10906]">
                        {entry.xp}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveLb(entry.playerId, entry.name)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-500 hover:bg-rose-500/25"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] p-5">
          <h2 className="font-display text-base font-bold text-[#100303] dark:text-white">
            Recent Cloud Sync Backups
          </h2>
          <div className="mt-3 max-h-72 overflow-y-auto rounded-xl border border-[#E5DFDF] dark:border-[#2f1515]">
            {!overview || overview.syncRecords.length === 0 ? (
              <p className="p-4 text-center text-xs text-[#8A8585]">No cloud backups yet.</p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E5DFDF] dark:border-[#2f1515] bg-[#FBF5F9] dark:bg-[#0f0303] font-mono text-[10px] text-[#8A8585]">
                  <tr>
                    <th className="px-3 py-2">Code</th>
                    <th className="px-3 py-2">Learner</th>
                    <th className="px-3 py-2 text-right">XP</th>
                    <th className="px-3 py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DFDF] dark:divide-[#2a1214]">
                  {overview.syncRecords.map((rec) => (
                    <tr key={rec.syncCode} className="text-[#100303] dark:text-white">
                      <td className="px-3 py-2 font-mono">{rec.syncCode}</td>
                      <td className="px-3 py-2">{rec.displayName}</td>
                      <td className="px-3 py-2 text-right font-mono">{rec.xp}</td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteSync(rec.syncCode)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-500 hover:bg-rose-500/25"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
