import React, { useEffect, useState } from 'react';
import {
  Cloud,
  CloudUpload,
  CloudDownload,
  Copy,
  Check,
  Trophy,
  Flame,
  RefreshCw,
  Medal,
  Share2,
} from 'lucide-react';
import { LearningProgress } from '../types';
import {
  LeaderboardEntry,
  fetchWeeklyLeaderboard,
  getOrCreatePlayerId,
  getSavedPlayerName,
  getSavedSyncCode,
  loadCloudProgress,
  saveCloudProgress,
  submitLeaderboardScore,
} from '../utils/cloudSync';
import { sounds } from '../utils/soundEffects';
import { getPublicSiteUrl } from '../utils/siteUrl';

interface CloudSyncAndLeaderboardProps {
  progress: LearningProgress;
  streakDays: number;
  levelTitle: string;
  onImportProgress?: (raw: unknown) => boolean;
}

export const CloudSyncAndLeaderboard: React.FC<CloudSyncAndLeaderboardProps> = ({
  progress,
  streakDays,
  levelTitle,
  onImportProgress,
}) => {
  const [syncCode, setSyncCode] = useState<string>(() => getSavedSyncCode());
  const [restoreInput, setRestoreInput] = useState<string>('');
  const [syncStatus, setSyncStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [syncLoading, setSyncLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [profileCopied, setProfileCopied] = useState<boolean>(false);

  const [playerName, setPlayerName] = useState<string>(() => getSavedPlayerName() || '');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [weekKey, setWeekKey] = useState<string>('');
  const [lbLoading, setLbLoading] = useState<boolean>(false);
  const [lbNotice, setLbNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const myPlayerId = getOrCreatePlayerId();

  const loadLeaderboard = async () => {
    setLbLoading(true);
    try {
      const data = await fetchWeeklyLeaderboard();
      setEntries(data.entries || []);
      setWeekKey(data.weekKey || '');
    } catch {
      // silent fallback
    } finally {
      setLbLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const handleCloudSave = async () => {
    setSyncLoading(true);
    setSyncStatus(null);
    try {
      const res = await saveCloudProgress(progress, syncCode || undefined, playerName || undefined);
      setSyncCode(res.syncCode);
      sounds.playCorrect();
      setSyncStatus({
        type: 'ok',
        text: `Cloud backup saved! Code: ${res.syncCode}`,
      });
    } catch (err) {
      setSyncStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Cloud sync failed.',
      });
    } finally {
      setSyncLoading(false);
    }
  };

  const handleCloudRestore = async () => {
    if (!restoreInput.trim() || !onImportProgress) return;
    setSyncLoading(true);
    setSyncStatus(null);
    try {
      const res = await loadCloudProgress(restoreInput.trim());
      const ok = onImportProgress(res.progress);
      if (ok) {
        setSyncCode(res.syncCode);
        if (res.displayName) setPlayerName(res.displayName);
        setRestoreInput('');
        sounds.playCorrect();
        setSyncStatus({
          type: 'ok',
          text: `Restored progress from ${res.syncCode}!`,
        });
      } else {
        setSyncStatus({ type: 'err', text: 'Cloud backup format was invalid.' });
      }
    } catch (err) {
      setSyncStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Restore failed.',
      });
    } finally {
      setSyncLoading(false);
    }
  };

  const handleCopyCode = async () => {
    if (!syncCode) return;
    try {
      await navigator.clipboard.writeText(syncCode);
      setCopied(true);
      sounds.playClick();
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleCopyProfileLink = async () => {
    if (!syncCode) return;
    const url = `${getPublicSiteUrl()}?profile=${encodeURIComponent(syncCode)}`;
    try {
      await navigator.clipboard.writeText(url);
      setProfileCopied(true);
      sounds.playClick();
      setTimeout(() => setProfileCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSubmitLeaderboard = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = playerName.trim() || 'PyVerse Coder';
    setLbLoading(true);
    setLbNotice(null);
    try {
      const res = await submitLeaderboardScore({
        name: cleanName,
        xp: progress.xp,
        streak: streakDays,
        lessonsDone: progress.completedLessons.length,
        levelTitle,
      });
      setEntries(res.entries || []);
      setWeekKey(res.weekKey || weekKey);
      sounds.playCorrect();
      setLbNotice({
        type: 'ok',
        text: res.rank
          ? `Rank #${res.rank} updated on Weekly Leaderboard!`
          : 'Score submitted to Weekly Leaderboard!',
      });
    } catch (err) {
      setLbNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not update leaderboard.',
      });
    } finally {
      setLbLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Cloud Sync Card */}
      <div className="rounded-2xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] p-5 shadow-xs lg:col-span-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-500">
            <Cloud className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-[#100303] dark:text-[#f0eaea]">
              Cloud Progress Sync
            </h3>
            <p className="text-xs text-[#8A8585] dark:text-[#9a8585]">
              Kisi bhi phone/laptop par apna XP & progress restore karein
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-[#E5DFDF] dark:border-[#2f1515] bg-[#FBF5F9] dark:bg-[#0f0303] p-3.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8A8585]">
              Your Sync Code
            </span>
            {syncCode && (
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#E10906] hover:underline"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>
          <div className="mt-1.5 font-mono text-lg font-bold tracking-wider text-[#100303] dark:text-white">
            {syncCode || 'Not synced yet'}
          </div>
          <button
            type="button"
            disabled={syncLoading}
            onClick={handleCloudSave}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E10906] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#c40805] disabled:opacity-60"
          >
            <CloudUpload className="h-4 w-4" />
            {syncLoading ? 'Syncing...' : syncCode ? 'Update Cloud Backup' : 'Generate Sync Code & Save'}
          </button>

          {syncCode && (
            <button
              type="button"
              onClick={handleCopyProfileLink}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#140607] px-4 py-2 text-xs font-semibold text-[#100303] dark:text-[#f0eaea] transition hover:border-[#E10906]"
            >
              {profileCopied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Share2 className="h-3.5 w-3.5 text-[#E10906]" />}
              {profileCopied ? 'Public Profile Link Copied!' : 'Copy Public Profile Link'}
            </button>
          )}
        </div>

        <div className="mt-4">
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8A8585]">
            Restore from another device
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              type="text"
              value={restoreInput}
              onChange={(e) => setRestoreInput(e.target.value.toUpperCase())}
              placeholder="PV-XXXX-XXXX"
              className="w-full rounded-xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#0f0303] px-3 py-2 font-mono text-xs text-[#100303] dark:text-white focus:border-[#E10906] focus:outline-none"
            />
            <button
              type="button"
              disabled={syncLoading || !restoreInput.trim()}
              onClick={handleCloudRestore}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#140607] px-3.5 py-2 text-xs font-semibold text-[#100303] dark:text-white hover:border-[#E10906] disabled:opacity-50"
            >
              <CloudDownload className="h-3.5 w-3.5 text-[#E10906]" />
              Restore
            </button>
          </div>
        </div>

        {syncStatus && (
          <div
            className={`mt-3 rounded-xl px-3 py-2 text-xs font-medium ${
              syncStatus.type === 'ok'
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
            }`}
          >
            {syncStatus.text}
          </div>
        )}
      </div>

      {/* Weekly XP Leaderboard Card */}
      <div className="rounded-2xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-white dark:bg-[#1a0808] p-5 shadow-xs lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#100303] dark:text-[#f0eaea]">
                Weekly XP Leaderboard
              </h3>
              <p className="text-xs text-[#8A8585] dark:text-[#9a8585]">
                {weekKey ? `Week ${weekKey} • Live Global Rankings` : 'Live Global Rankings'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadLeaderboard}
            disabled={lbLoading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DFDF] dark:border-[#3a1a1a] px-2.5 py-1.5 text-xs font-medium text-[#8A8585] hover:text-[#100303] dark:hover:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${lbLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <form onSubmit={handleSubmitLeaderboard} className="mt-4 flex flex-wrap gap-2">
          <input
            type="text"
            maxLength={24}
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Apna naam likhein (e.g. Saif Ahmad)"
            className="min-w-[180px] flex-1 rounded-xl border border-[#E5DFDF] dark:border-[#3a1a1a] bg-[#FBF5F9] dark:bg-[#0f0303] px-3 py-2 text-xs text-[#100303] dark:text-white focus:border-[#E10906] focus:outline-none"
          />
          <button
            type="submit"
            disabled={lbLoading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E10906] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#c40805] disabled:opacity-60"
          >
            <Medal className="h-3.5 w-3.5" />
            Publish My {progress.xp} XP
          </button>
        </form>

        {lbNotice && (
          <div
            className={`mt-2.5 rounded-xl px-3 py-2 text-xs font-medium ${
              lbNotice.type === 'ok'
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
            }`}
          >
            {lbNotice.text}
          </div>
        )}

        <div className="mt-4 max-h-64 overflow-y-auto rounded-xl border border-[#E5DFDF] dark:border-[#2f1515]">
          {entries.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#8A8585]">
              {lbLoading
                ? 'Loading weekly rankings...'
                : 'Is week abhi koi entry nahi hai — pehle champion aap banein!'}
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5DFDF] dark:border-[#2f1515] bg-[#FBF5F9] dark:bg-[#0f0303] font-mono text-[10px] uppercase text-[#8A8585]">
                <tr>
                  <th className="px-3 py-2">Rank</th>
                  <th className="px-3 py-2">Learner</th>
                  <th className="px-3 py-2">Level</th>
                  <th className="px-3 py-2 text-right">Streak</th>
                  <th className="px-3 py-2 text-right">XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFDF] dark:divide-[#2a1214]">
                {entries.map((entry, idx) => {
                  const isMe = entry.playerId === myPlayerId;
                  const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
                  return (
                    <tr
                      key={entry.playerId}
                      className={
                        isMe
                          ? 'bg-[#E10906]/10 font-semibold text-[#100303] dark:text-white'
                          : 'text-[#100303] dark:text-[#e5dada]'
                      }
                    >
                      <td className="px-3 py-2 font-mono">{medal}</td>
                      <td className="px-3 py-2">
                        {entry.name} {isMe && <span className="ml-1 text-[10px] text-[#E10906]">(You)</span>}
                      </td>
                      <td className="px-3 py-2 text-[#8A8585]">{entry.levelTitle}</td>
                      <td className="px-3 py-2 text-right font-mono">
                        <span className="inline-flex items-center gap-1 text-amber-500">
                          <Flame className="h-3 w-3" />
                          {entry.streak}d
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-bold text-[#E10906]">
                        {entry.xp}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
