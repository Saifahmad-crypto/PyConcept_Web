import { useState, useCallback, useEffect, useRef, lazy, Suspense } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
  GamesHubTabId,
  LabTabId,
  RevisionTabId,
  SectionId,
  SimulatorId,
  StudioTabId,
  TopicId,
  TutorSimulatorContext,
} from './types';
import { useProgress } from './hooks/useProgress';
import { useHashRoute } from './hooks/useHashRoute';
import { Navbar } from './components/Navbar';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { parseVerificationFromUrl } from './utils/certificateSecurity';
import { PublicProfileModal, parseProfileCodeFromUrl } from './components/PublicProfileModal';
import { fetchPublicAnnouncement, SiteAnnouncement } from './utils/adminClient';
import { LevelUpModal } from './components/LevelUpModal';
import { getLearnerLevel } from './data/ecosystemData';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { MobileBottomNav } from './components/MobileBottomNav';

const LandingPage = lazy(() => import('./components/LandingPage').then((m) => ({ default: m.LandingPage })));
const HomePage = lazy(() => import('./components/HomePage').then((m) => ({ default: m.HomePage })));
const LearningWorldPage = lazy(() => import('./components/LearningWorldPage').then((m) => ({ default: m.LearningWorldPage })));
const InteractiveLabPage = lazy(() => import('./components/lab/InteractiveLabPage').then((m) => ({ default: m.InteractiveLabPage })));
const GameZonePage = lazy(() => import('./components/games/GameZonePage').then((m) => ({ default: m.GameZonePage })));
const CodingStudioPage = lazy(() => import('./components/studio/CodingStudioPage').then((m) => ({ default: m.CodingStudioPage })));
const RevisionHubPage = lazy(() => import('./components/revision/RevisionHubPage').then((m) => ({ default: m.RevisionHubPage })));
const ProgressDashboard = lazy(() => import('./components/ProgressDashboard').then((m) => ({ default: m.ProgressDashboard })));
const CertificateVerificationModal = lazy(() => import('./components/CertificateVerificationModal').then((m) => ({ default: m.CertificateVerificationModal })));
const AdaptiveTutorPage = lazy(() =>
  import('./components/tutor/AdaptiveTutorPage').then((m) => ({ default: m.AdaptiveTutorPage }))
);
const AdminPortalPage = lazy(() =>
  import('./components/AdminPortalPage').then((m) => ({ default: m.AdminPortalPage }))
);

function PageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E10906] border-t-transparent" />
        <span className="font-mono text-xs text-[#8A8585] dark:text-[#9a8585]">Loading PyVerse...</span>
      </div>
    </div>
  );
}

export default function App() {
  const [activeSection, setHashSection] = useHashRoute();
  const [activeTopic, setActiveTopic] = useState<TopicId>('basics');
  const [activeLabTab, setActiveLabTab] = useState<LabTabId>('simulators');
  const [activeGamesTab, setActiveGamesTab] = useState<GamesHubTabId>('mini-games');
  const [activeStudioTab, setActiveStudioTab] = useState<StudioTabId>('sandbox');
  const [activeRevisionTab, setActiveRevisionTab] = useState<RevisionTabId>('cheat-sheets');
  const [selectedSimulator, setSelectedSimulator] = useState<SimulatorId | null>(null);
  const [sandboxCode, setSandboxCode] = useState<string | null>(null);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [pendingTutorSimContext, setPendingTutorSimContext] =
    useState<TutorSimulatorContext | null>(null);
  const [verifyModalOpen, setVerifyModalOpen] = useState<boolean>(() => {
    return typeof window !== 'undefined' && parseVerificationFromUrl() !== null;
  });
  const [publicProfileCode, setPublicProfileCode] = useState<string | null>(() => {
    return typeof window !== 'undefined' ? parseProfileCodeFromUrl() : null;
  });
  const [announcement, setAnnouncement] = useState<SiteAnnouncement | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [levelUpData, setLevelUpData] = useState<{ level: number; title: string; xp: number } | null>(null);

  useEffect(() => {
    fetchPublicAnnouncement().then((ann) => {
      if (ann.enabled && ann.text) setAnnouncement(ann);
    });
  }, []);

  const {
    progress,
    toggleLesson,
    completeMission,
    completeDailyQuest,
    markChallengeComplete,
    completeBugHunt,
    completeEscapeRoom,
    toggleFlashcardUnderstood,
    recordQuizResult,
    recordGameScore,
    recordSimulatorRun,
    recordSandboxRun,
    saveSnippet,
    deleteSnippet,
    updatePreferences,
    setTutorTopic,
    setTutorDifficulty,
    markConceptUnderstood,
    markConceptToReview,
    removeConceptTag,
    recordPracticeAttempt,
    resetProgress,
    importProgress,
    toggleBookmark,
    saveLessonNote,
    deleteLessonNote,
  } = useProgress();

  const prevLevelRef = useRef<number>(getLearnerLevel(progress.xp).current.level);

  useEffect(() => {
    const info = getLearnerLevel(progress.xp);
    if (info.current.level > prevLevelRef.current) {
      setLevelUpData({
        level: info.current.level,
        title: info.current.title,
        xp: progress.xp,
      });
    }
    prevLevelRef.current = info.current.level;
  }, [progress.xp]);

  // Global keyboard shortcut Ctrl+K / Cmd+K for PyVerse Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Listen for certificate verification URLs
  useEffect(() => {
    const checkVerificationUrl = () => {
      if (parseVerificationFromUrl()) {
        setVerifyModalOpen(true);
      }
    };
    window.addEventListener('hashchange', checkVerificationUrl);
    window.addEventListener('popstate', checkVerificationUrl);
    return () => {
      window.removeEventListener('hashchange', checkVerificationUrl);
      window.removeEventListener('popstate', checkVerificationUrl);
    };
  }, []);

  const navigateTo = useCallback((section: SectionId) => {
    if (section === 'simulators') {
      setActiveLabTab('simulators');
      setSelectedSimulator(null);
      setHashSection('lab');
    } else if (section === 'playground') {
      setActiveStudioTab('sandbox');
      setHashSection('studio');
    } else if (section === 'challenges') {
      setActiveStudioTab('challenges');
      setHashSection('studio');
    } else if (section === 'quiz') {
      setActiveRevisionTab('quizzes');
      setHashSection('revision');
    } else {
      setHashSection(section);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [setHashSection]);

  const openTopic = useCallback(
    (topic: TopicId) => {
      setActiveTopic(topic);
      navigateTo('learn');
    },
    [navigateTo]
  );

  const openLabTab = useCallback(
    (tab: LabTabId) => {
      setActiveLabTab(tab);
      if (tab === 'simulators') {
        setSelectedSimulator(null);
      }
      navigateTo('lab');
    },
    [navigateTo]
  );

  const openGamesTab = useCallback(
    (tab: GamesHubTabId) => {
      setActiveGamesTab(tab);
      navigateTo('games');
    },
    [navigateTo]
  );

  const openRevisionTab = useCallback(
    (tab: RevisionTabId) => {
      setActiveRevisionTab(tab);
      navigateTo('revision');
    },
    [navigateTo]
  );

  const handleOpenInPlayground = useCallback(
    (code: string) => {
      setSandboxCode(code);
      setActiveStudioTab('sandbox');
      navigateTo('studio');
    },
    [navigateTo]
  );

  const handleConsumeSandboxCode = useCallback(() => {
    setSandboxCode(null);
  }, []);

  const handleOpenChallenge = useCallback(
    (challengeId: string) => {
      setSelectedChallengeId(challengeId);
      setActiveStudioTab('challenges');
      navigateTo('studio');
    },
    [navigateTo]
  );

  const handleConsumeChallengeId = useCallback(() => {
    setSelectedChallengeId(null);
  }, []);

  const handleAskTutorFromSimulator = useCallback(
    (ctx: TutorSimulatorContext) => {
      setPendingTutorSimContext(ctx);
      navigateTo('tutor');
    },
    [navigateTo]
  );

  const handleConsumeSimulatorContext = useCallback(() => {
    setPendingTutorSimContext(null);
  }, []);

  const handleOpenTutorWithCode = useCallback(
    (snippet: string) => {
      setPendingTutorSimContext({
        simulatorId: 'traffic-signal',
        simulatorTitle: 'Custom Python Code Analysis',
        category: 'Custom Code',
        concepts: ['Python Syntax', 'Logic Flow'],
        code: snippet,
      });
      navigateTo('tutor');
    },
    [navigateTo]
  );

  const reducedMotion = progress.preferences.reducedMotion;

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div className="flex min-h-screen flex-col bg-[#FBF5F9] dark:bg-[#0f0303] text-[#100303] dark:text-[#f0eaea]">
        {activeSection !== 'landing' && (
          <Navbar
            activeSection={activeSection}
            xp={progress.xp}
            preferences={progress.preferences}
            onUpdatePreferences={updatePreferences}
            onOpenSearch={() => setSearchOpen(true)}
            onNavigate={navigateTo}
          />
        )}

        {announcement && announcement.enabled && announcement.text && !bannerDismissed && (
          <div
            className={`border-b px-4 py-2 text-center text-xs font-medium text-white ${
              announcement.tone === 'emerald'
                ? 'border-emerald-700 bg-emerald-600'
                : announcement.tone === 'amber'
                ? 'border-amber-700 bg-amber-600'
                : 'border-[#B20705] bg-[#E10906]'
            }`}
          >
            <span>{announcement.text}</span>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              className="ml-3 rounded bg-black/20 px-2 py-0.5 text-[10px] font-semibold hover:bg-black/30"
            >
              Dismiss
            </button>
          </div>
        )}

        <main className="flex-1 bg-[#FBF5F9] dark:bg-[#0f0303] pb-16 lg:pb-0">
          <Suspense fallback={<PageFallback />}>
            <motion.div
              key={`${activeSection}-${activeLabTab}-${selectedSimulator ?? 'hub'}`}
              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.2, ease: 'easeOut' }}
            >
              {activeSection === 'landing' && (
                <LandingPage
                  onEnterApp={() => navigateTo('home')}
                  onOpenSection={(sec) => {
                    if (sec === 'lab') {
                      openLabTab('create-system');
                    } else {
                      navigateTo(sec);
                    }
                  }}
                  onOpenGamesTab={openGamesTab}
                  onOpenRevisionTab={openRevisionTab}
                />
              )}

              {activeSection === 'home' && (
                <HomePage
                  progress={progress}
                  onNavigate={navigateTo}
                  onOpenTopic={openTopic}
                  onOpenLabTab={openLabTab}
                  onOpenGamesTab={openGamesTab}
                  onOpenRevisionTab={openRevisionTab}
                  onCompleteDailyQuest={completeDailyQuest}
                />
              )}

              {activeSection === 'learn' && (
                <LearningWorldPage
                  activeTopic={activeTopic}
                  onChangeTopic={setActiveTopic}
                  progress={progress}
                  onToggleLesson={toggleLesson}
                  onCompleteMission={completeMission}
                  onCompleteDailyQuest={completeDailyQuest}
                  onNavigate={navigateTo}
                  onOpenGamesTab={openGamesTab}
                  onOpenInSandbox={handleOpenInPlayground}
                  onToggleBookmark={toggleBookmark}
                  onSaveLessonNote={saveLessonNote}
                  onDeleteLessonNote={deleteLessonNote}
                />
              )}

              {activeSection === 'lab' && (
                <InteractiveLabPage
                  activeTab={activeLabTab}
                  onChangeTab={setActiveLabTab}
                  selectedSimulator={selectedSimulator}
                  onSelectSimulator={setSelectedSimulator}
                  visitedSimulators={progress.visitedSimulators}
                  onRecordSimulatorRun={recordSimulatorRun}
                  onAskTutor={handleAskTutorFromSimulator}
                  onOpenInStudio={handleOpenInPlayground}
                  completedChallenges={progress.completedChallenges}
                  onOpenChallenge={handleOpenChallenge}
                />
              )}

              {activeSection === 'games' && (
                <GameZonePage
                  activeTab={activeGamesTab}
                  onChangeTab={setActiveGamesTab}
                  gameScores={progress.gameScores}
                  gameAttempts={progress.gameAttempts}
                  onRecordGameScore={recordGameScore}
                  completedEscapeRooms={progress.completedEscapeRooms}
                  onCompleteEscapeRoom={completeEscapeRoom}
                  completedBugHunts={progress.completedBugHunts}
                  onCompleteBugHunt={completeBugHunt}
                  completedChallenges={progress.completedChallenges}
                  onCompleteChallenge={markChallengeComplete}
                  quizScores={progress.quizScores}
                  onRecordQuizResult={recordQuizResult}
                />
              )}

              {activeSection === 'studio' && (
                <CodingStudioPage
                  activeTab={activeStudioTab}
                  onChangeTab={setActiveStudioTab}
                  externalCode={sandboxCode}
                  onConsumeExternalCode={handleConsumeSandboxCode}
                  onRecordSandboxRun={recordSandboxRun}
                  savedSnippets={progress.savedSnippets}
                  onSaveSnippet={saveSnippet}
                  onDeleteSnippet={deleteSnippet}
                  completedChallenges={progress.completedChallenges}
                  onCompleteChallenge={markChallengeComplete}
                  externalChallengeId={selectedChallengeId}
                  onConsumeExternalChallenge={handleConsumeChallengeId}
                  onOpenTutorWithCode={handleOpenTutorWithCode}
                />
              )}

              {activeSection === 'tutor' && (
                <Suspense
                  fallback={
                    <div className="mx-auto max-w-7xl px-4 py-12 text-center font-mono text-xs text-[#8A8585]">
                      Loading PyVerse AI Tutor...
                    </div>
                  }
                >
                  <AdaptiveTutorPage
                    progress={progress}
                    onSetTopic={setTutorTopic}
                    onSetDifficulty={setTutorDifficulty}
                    onMarkUnderstood={markConceptUnderstood}
                    onMarkToReview={markConceptToReview}
                    onRemoveConcept={removeConceptTag}
                    onRecordPracticeAttempt={recordPracticeAttempt}
                    onResetProgress={resetProgress}
                    onNavigate={navigateTo}
                    onOpenTopic={openTopic}
                    onOpenInPlayground={handleOpenInPlayground}
                    pendingSimulatorContext={pendingTutorSimContext}
                    onConsumeSimulatorContext={handleConsumeSimulatorContext}
                  />
                </Suspense>
              )}

              {activeSection === 'revision' && (
                <RevisionHubPage
                  activeTab={activeRevisionTab}
                  onChangeTab={setActiveRevisionTab}
                  understoodFlashcards={progress.understoodFlashcards}
                  onToggleFlashcardUnderstood={toggleFlashcardUnderstood}
                  quizScores={progress.quizScores}
                  onRecordQuizResult={recordQuizResult}
                  onOpenInStudio={handleOpenInPlayground}
                />
              )}

              {activeSection === 'progress' && (
                <ProgressDashboard
                  progress={progress}
                  onToggleLesson={toggleLesson}
                  onResetProgress={resetProgress}
                  onImportProgress={importProgress}
                  onNavigate={navigateTo}
                  onOpenTopic={openTopic}
                  onOpenGamesTab={openGamesTab}
                  onOpenRevisionTab={openRevisionTab}
                />
              )}

              {activeSection === 'admin' && (
                <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                  <AdminPortalPage />
                </div>
              )}
            </motion.div>
          </Suspense>
        </main>

        <GlobalSearchModal
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
          onNavigate={navigateTo}
          onOpenTopic={openTopic}
          onOpenLabTab={openLabTab}
          onOpenGamesTab={openGamesTab}
          onOpenRevisionTab={openRevisionTab}
        />

        {verifyModalOpen && (
          <Suspense fallback={null}>
            <CertificateVerificationModal
              onClose={() => {
                setVerifyModalOpen(false);
                if (window.location.hash.includes('verify')) {
                  window.location.hash = '#/';
                }
              }}
              onNavigateHome={() => {
                setVerifyModalOpen(false);
                navigateTo('home');
              }}
            />
          </Suspense>
        )}

        {publicProfileCode && (
          <PublicProfileModal
            profileCode={publicProfileCode}
            onClose={() => {
              setPublicProfileCode(null);
              if (window.location.search.includes('profile=')) {
                const url = new URL(window.location.href);
                url.searchParams.delete('profile');
                window.history.replaceState({}, '', url.toString());
              }
            }}
          />
        )}

        <LevelUpModal
          levelInfo={levelUpData}
          onClose={() => setLevelUpData(null)}
        />
        {activeSection !== 'landing' && activeSection !== 'admin' && (
          <MobileBottomNav
            activeSection={activeSection}
            onNavigate={navigateTo}
          />
        )}
        <SpeedInsights />
      </div>
    </MotionConfig>
  );
}
