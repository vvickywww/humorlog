import { useState } from 'react';
import { Menu, Plus, X } from 'lucide-react';
import { GameplayTracker } from './components/GameplayTracker';
import { HumorDiary } from './components/HumorDiary';
import { ProgressDashboard } from './components/ProgressDashboard';
import {
  deleteDiaryEntry,
  deleteGameplayRecord,
  getActiveUserId,
  getDiaryEntries,
  getGameplayRecords,
  saveDiaryEntry,
  saveGameplayRecord,
} from './services/storage';
import { ActiveTab, DiaryEntry, GameplayRecord } from './types/humor';

export default function App() {
  const [activeUserId] = useState<string>(() => getActiveUserId());
  const [gameplayRecords, setGameplayRecords] = useState<GameplayRecord[]>(() =>
    getGameplayRecords(getActiveUserId())
  );
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>(() =>
    getDiaryEntries(getActiveUserId())
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('gameplay');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSaveGameplay = (record: GameplayRecord) => {
    const next = saveGameplayRecord(record);
    setGameplayRecords(next);
  };

  const handleDeleteGameplay = (id: string) => {
    const next = deleteGameplayRecord(id, activeUserId);
    setGameplayRecords(next);
  };

  const handleSaveDiary = (entry: DiaryEntry) => {
    const next = saveDiaryEntry(entry);
    setDiaryEntries(next);
  };

  const handleDeleteDiary = (id: string) => {
    const next = deleteDiaryEntry(id, activeUserId);
    setDiaryEntries(next);
  };

  const navigateTo = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'gameplay', label: 'Gameplay Log' },
    { id: 'progress', label: 'My Progress' },
    { id: 'diary', label: 'Humor Diary' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#18181B]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E4E4E7]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('gameplay')}
            className="font-editorial text-xl font-semibold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E43] rounded-md"
          >
            Humor Log
          </button>

          {/* Zone 2: Clean Typography Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'text-[#18181B] border-[#1F6E43]'
                      : 'text-[#52525B] border-transparent hover:text-[#18181B]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('gameplay')}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1F6E43] hover:bg-[#185835] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Log Round
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-xl text-[#18181B] hover:bg-[#F4F4F5]"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Panel */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[#E4E4E7] bg-white px-4 py-3 flex flex-col gap-1"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#E9F5EE] text-[#175232]'
                      : 'text-[#52525B] hover:bg-[#F4F4F5]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Quiet Editorial Tagline Ribbon */}
      <div className="border-b border-[#E4E4E7] bg-[#F4F4F5]/70">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-[#52525B]">
          <p className="italic font-editorial text-[13px] text-[#3F3F46]">
            Your side project to track your daily humor encounters, gameplay, and
            progress.
          </p>
          <p className="text-[#52525B] whitespace-nowrap shrink-0 tabular-nums">
            <strong className="font-semibold text-[#18181B]">
              {gameplayRecords.length}
            </strong>{' '}
            rounds ·{' '}
            <strong className="font-semibold text-[#18181B]">
              {diaryEntries.length}
            </strong>{' '}
            diary notes
          </p>
        </div>
      </div>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-8 py-8 sm:py-10">
        {activeTab === 'gameplay' && (
          <GameplayTracker
            records={gameplayRecords}
            userId={activeUserId}
            onSaveRecord={handleSaveGameplay}
            onDeleteRecord={handleDeleteGameplay}
            onNavigateProgress={() => navigateTo('progress')}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressDashboard
            records={gameplayRecords}
            onNavigateGameplay={() => navigateTo('gameplay')}
          />
        )}

        {activeTab === 'diary' && (
          <HumorDiary
            entries={diaryEntries}
            userId={activeUserId}
            onSaveEntry={handleSaveDiary}
            onDeleteEntry={handleDeleteDiary}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E4E4E7] bg-white mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#71717A]">
          <p>
            Humor Log — Companion to Joke A Round for noticing, unpacking, and
            enjoying everyday humor.
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigateTo('gameplay')}
              className="hover:text-[#18181B]"
            >
              Gameplay Log
            </button>
            <button
              type="button"
              onClick={() => navigateTo('progress')}
              className="hover:text-[#18181B]"
            >
              My Progress
            </button>
            <button
              type="button"
              onClick={() => navigateTo('diary')}
              className="hover:text-[#18181B]"
            >
              Humor Diary
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
