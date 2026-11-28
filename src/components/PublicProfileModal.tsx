import React, { useEffect, useState } from 'react';
import {
  X,
  Trophy,
  Flame,
  BookOpen,
  Code2,
  Bug,
  KeyRound,
  ShieldCheck,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { loadCloudProgress } from '../utils/cloudSync';
import { computeStreakDays } from '../hooks/useProgress';
import { getLearnerLevel } from '../data/ecosystemData';
import { LearningProgress } from '../types';

interface PublicProfileModalProps {
  profileCode: string | null;
  onClose: () => void;
}

export function parseProfileCodeFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const searchParams = new URLSearchParams(window.location.search);
  const q = searchParams.get('profile');
  if (q && q.trim().length >= 6) return q.trim().toUpperCase();

  const hash = window.location.hash || '';
  const match = hash.match(/profile=([A-Za-z0-9-]{6,16})/i);
  return match ? match[1].toUpperCase() : null;
}

export const PublicProfileModal: React.FC<PublicProfileModalProps> = ({
  profileCode,
  onClose,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState('PyVerse Learner');
  const [updatedAt, setUpdatedAt] = useState('');
  const [data, setData] = useState<LearningProgress | null>(null);

  useEffect(() => {
    if (!profileCode) return;
    let active = true;
    setLoading(true);
    setError(null);

    loadCloudProgress(profileCode)
      .then((res) => {
        if (!active) return;
        setDisplayName(res.displayName || 'PyVerse Learner');
        setUpdatedAt(res.updatedAt || '');
        setData(res.progress as LearningProgress);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Profile not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [profileCode]);

  if (!profileCode) return null;

  const xp = data?.xp ?? 0;
  const levelInfo = getLearnerLevel(xp);
  const streak = data?.activeDates ? computeStreakDays(data.activeDates) : 0;
  const lessons = data?.completedLessons?.length ?? 0;
  const challenges = data?.completedChallenges?.length ?? 0;
  const bugHunts = data?.completedBugHunts?.length ?? 0;
  const vaults = data?.completedEscapeRooms?.length ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-[#3A1D1D] bg-[#120405] p-6 text-white shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close public profile"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#9a8585] hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          VERIFIED PYVERSE LEARNER PROFILE
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 text-xs text-[#9a8585]">
            <Loader2 className="h-6 w-6 animate-spin text-[#E10906]" />
            <span className="mt-2 font-mono">Loading {profileCode}...</span>
          </div>
        ) : error ? (
          <div className="py-8 text-center">
            <p className="text-sm font-semibold text-rose-400">{error}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 rounded-xl bg-[#E10906] px-5 py-2 text-xs font-semibold text-white"
            >
              Explore PyVerse
            </button>
          </div>
        ) : (
          <div className="mt-4">
            <div className="flex items-start justify-between gap-4 border-b border-[#2c1515] pb-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-white">
                  {displayName}
                </h2>
                <p className="mt-0.5 font-mono text-xs text-[#E10906]">
                  Level {levelInfo.current.level} · {levelInfo.current.title}
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#8A8585]">
                  ID: {profileCode} {updatedAt ? `• Synced ${new Date(updatedAt).toLocaleDateString()}` : ''}
                </p>
              </div>
              <div className="rounded-xl border border-[#3a1a1a] bg-[#1a0709] px-3.5 py-2 text-right">
                <div className="font-mono text-[10px] text-[#9a8585]">TOTAL XP</div>
                <div className="font-mono text-xl font-extrabold text-[#E10906]">{xp}</div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#2f1515] bg-[#1a0709] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#9a8585]">
                  <Flame className="h-3.5 w-3.5 text-amber-400" />
                  Streak
                </div>
                <div className="mt-1 font-mono text-lg font-bold">{streak} days</div>
              </div>
              <div className="rounded-xl border border-[#2f1515] bg-[#1a0709] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#9a8585]">
                  <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
                  Lessons
                </div>
                <div className="mt-1 font-mono text-lg font-bold">{lessons}</div>
              </div>
              <div className="rounded-xl border border-[#2f1515] bg-[#1a0709] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#9a8585]">
                  <Code2 className="h-3.5 w-3.5 text-sky-400" />
                  Challenges
                </div>
                <div className="mt-1 font-mono text-lg font-bold">{challenges}</div>
              </div>
              <div className="rounded-xl border border-[#2f1515] bg-[#1a0709] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#9a8585]">
                  <Bug className="h-3.5 w-3.5 text-rose-400" />
                  Bug Hunts
                </div>
                <div className="mt-1 font-mono text-lg font-bold">{bugHunts}</div>
              </div>
              <div className="rounded-xl border border-[#2f1515] bg-[#1a0709] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#9a8585]">
                  <KeyRound className="h-3.5 w-3.5 text-purple-400" />
                  Vaults
                </div>
                <div className="mt-1 font-mono text-lg font-bold">{vaults}</div>
              </div>
              <div className="rounded-xl border border-[#2f1515] bg-[#1a0709] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#9a8585]">
                  <Trophy className="h-3.5 w-3.5 text-amber-400" />
                  Rank Tier
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-amber-300">
                  {levelInfo.current.title}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E10906] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#c40805]"
            >
              Start Learning Python on PyVerse
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
