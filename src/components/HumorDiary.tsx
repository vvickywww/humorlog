import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ImagePlus,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { compressImageToDataUrl } from '../services/storage';
import {
  COMPREHENSION_LEVELS,
  ComprehensionLevel,
  DiaryEntry,
  EverydayDiaryEntry,
  GameplayReflectionDiaryEntry,
  HUMOR_TYPES,
  HumorType,
} from '../types/humor';
import {
  formatDisplayDate,
  getComprehensionMeta,
} from '../utils/humorFormatting';

interface HumorDiaryProps {
  entries: DiaryEntry[];
  userId: string;
  onSaveEntry: (entry: DiaryEntry) => void;
  onDeleteEntry: (id: string) => void;
}

type CategoryFilter = 'all' | 'everyday' | 'gameplay_reflection';
type SortOrder = 'newest' | 'oldest';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const HumorDiary: React.FC<HumorDiaryProps> = ({
  entries,
  userId,
  onSaveEntry,
  onDeleteEntry,
}) => {
  // Timeline filters
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [humorTypeFilter, setHumorTypeFilter] = useState<HumorType | 'All'>(
    'All'
  );
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  // Composer state
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [entryMode, setEntryMode] = useState<'everyday' | 'gameplay_reflection'>(
    'everyday'
  );

  // Everyday fields
  const [date, setDate] = useState(getTodayIso);
  const [locationOrContext, setLocationOrContext] = useState('');
  const [originalQuote, setOriginalQuote] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [imageUploading, setImageUploading] = useState(false);
  const [humorType, setHumorType] = useState<HumorType>('Pun');
  const [initialInterpretation, setInitialInterpretation] = useState('');
  const [understood, setUnderstood] = useState<ComprehensionLevel>('Yes');
  const [whatMadeItFunny, setWhatMadeItFunny] = useState('');
  const [howResponded, setHowResponded] = useState('');
  const [personalReflection, setPersonalReflection] = useState('');

  // Gameplay Reflection fields
  const [gameSession, setGameSession] = useState('');
  const [funniestMoment, setFunniestMoment] = useState('');
  const [mostChallengingType, setMostChallengingType] =
    useState<HumorType>('Cultural Reference');
  const [somethingNewLearned, setSomethingNewLearned] = useState('');
  const [tryDifferentlyNextTime, setTryDifferentlyNextTime] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const resetComposer = (
    mode: 'everyday' | 'gameplay_reflection' = 'everyday'
  ) => {
    setEditingEntryId(null);
    setEntryMode(mode);
    setDate(getTodayIso());
    setLocationOrContext('');
    setOriginalQuote('');
    setImageUrl(undefined);
    setHumorType('Pun');
    setInitialInterpretation('');
    setUnderstood('Yes');
    setWhatMadeItFunny('');
    setHowResponded('');
    setPersonalReflection('');
    setGameSession('');
    setFunniestMoment('');
    setMostChallengingType('Cultural Reference');
    setSomethingNewLearned('');
    setTryDifferentlyNextTime('');
    setFormError(null);
  };

  const openNewComposer = (mode: 'everyday' | 'gameplay_reflection') => {
    resetComposer(mode);
    setSavedNotice(null);
    setIsComposerOpen(true);
  };

  const openEditComposer = (entry: DiaryEntry) => {
    setEditingEntryId(entry.id);
    setSavedNotice(null);
    setFormError(null);

    if (entry.entryType === 'everyday') {
      setEntryMode('everyday');
      setDate(entry.date);
      setLocationOrContext(entry.locationOrContext);
      setOriginalQuote(entry.originalQuote);
      setImageUrl(entry.imageUrl);
      setHumorType(entry.humorType);
      setInitialInterpretation(entry.initialInterpretation);
      setUnderstood(entry.understood);
      setWhatMadeItFunny(entry.whatMadeItFunny);
      setHowResponded(entry.howResponded);
      setPersonalReflection(entry.personalReflection);
    } else {
      setEntryMode('gameplay_reflection');
      setDate(entry.date);
      setGameSession(entry.gameSession);
      setFunniestMoment(entry.funniestMoment);
      setMostChallengingType(entry.mostChallengingType);
      setSomethingNewLearned(entry.somethingNewLearned);
      setHowResponded(entry.howResponded);
      setTryDifferentlyNextTime(entry.tryDifferentlyNextTime);
    }

    setIsComposerOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploading(true);
    setFormError(null);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setImageUrl(dataUrl);
    } catch {
      setFormError('Could not process that image file. Please try a JPG or PNG.');
    } finally {
      setImageUploading(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) {
      setFormError('Please pick a date for this journal entry.');
      return;
    }

    const nowIso = new Date().toISOString();
    const existing = editingEntryId
      ? entries.find((item) => item.id === editingEntryId)
      : undefined;

    if (entryMode === 'everyday') {
      if (
        !locationOrContext.trim() ||
        !originalQuote.trim() ||
        !initialInterpretation.trim()
      ) {
        setFormError(
          'Please fill in the location/context, the joke or moment, and your initial interpretation.'
        );
        return;
      }

      const payload: EverydayDiaryEntry = {
        id: existing
          ? existing.id
          : `diary_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        userId,
        entryType: 'everyday',
        date,
        locationOrContext: locationOrContext.trim(),
        originalQuote: originalQuote.trim(),
        imageUrl,
        humorType,
        initialInterpretation: initialInterpretation.trim(),
        understood,
        whatMadeItFunny: whatMadeItFunny.trim() || 'Shared cultural playfulness.',
        howResponded: howResponded.trim() || 'Smiled and took note of the phrasing.',
        personalReflection:
          personalReflection.trim() || 'Noted for future conversations.',
        createdAt: existing ? existing.createdAt : nowIso,
        updatedAt: nowIso,
      };
      onSaveEntry(payload);
    } else {
      if (
        !gameSession.trim() ||
        !funniestMoment.trim() ||
        !somethingNewLearned.trim()
      ) {
        setFormError(
          'Please include the game session, funniest moment, and something new you learned.'
        );
        return;
      }

      const payload: GameplayReflectionDiaryEntry = {
        id: existing
          ? existing.id
          : `diary_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        userId,
        entryType: 'gameplay_reflection',
        date,
        gameSession: gameSession.trim(),
        funniestMoment: funniestMoment.trim(),
        mostChallengingType,
        somethingNewLearned: somethingNewLearned.trim(),
        howResponded: howResponded.trim() || 'Asked questions and laughed along.',
        tryDifferentlyNextTime:
          tryDifferentlyNextTime.trim() ||
          'Pause for tone and ask for context right away.',
        createdAt: existing ? existing.createdAt : nowIso,
        updatedAt: nowIso,
      };
      onSaveEntry(payload);
    }

    setSavedNotice(
      editingEntryId
        ? 'Diary entry updated in your timeline.'
        : 'New memory added to your Humor Diary.'
    );
    setIsComposerOpen(false);
    resetComposer(entryMode);
  };

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = entries.filter((entry) => {
      if (categoryFilter !== 'all' && entry.entryType !== categoryFilter) {
        return false;
      }
      if (dateFrom && entry.date < dateFrom) return false;
      if (dateTo && entry.date > dateTo) return false;

      if (humorTypeFilter !== 'All') {
        const entryHumor =
          entry.entryType === 'everyday'
            ? entry.humorType
            : entry.mostChallengingType;
        if (entryHumor !== humorTypeFilter) return false;
      }

      if (!q) return true;
      if (entry.entryType === 'everyday') {
        return (
          entry.locationOrContext.toLowerCase().includes(q) ||
          entry.originalQuote.toLowerCase().includes(q) ||
          entry.personalReflection.toLowerCase().includes(q) ||
          entry.humorType.toLowerCase().includes(q)
        );
      } else {
        return (
          entry.gameSession.toLowerCase().includes(q) ||
          entry.funniestMoment.toLowerCase().includes(q) ||
          entry.somethingNewLearned.toLowerCase().includes(q) ||
          entry.mostChallengingType.toLowerCase().includes(q)
        );
      }
    });

    return [...list].sort((a, b) => {
      const cmp =
        a.date !== b.date
          ? a.date.localeCompare(b.date)
          : a.createdAt.localeCompare(b.createdAt);
      return sortOrder === 'newest' ? -cmp : cmp;
    });
  }, [
    entries,
    categoryFilter,
    humorTypeFilter,
    dateFrom,
    dateTo,
    searchQuery,
    sortOrder,
  ]);

  const hasFilters =
    categoryFilter !== 'all' ||
    humorTypeFilter !== 'All' ||
    Boolean(dateFrom) ||
    Boolean(dateTo) ||
    Boolean(searchQuery);

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E4E4E7] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium tracking-wide text-[#52525B]">
            Humor Diary · Everyday Encounters & Reflections
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#18181B] tracking-tight text-balance">
            Your scrapbook of real-world laughs and small discoveries
          </h1>
          <p className="text-base text-[#52525B] max-w-2xl leading-relaxed">
            Collect overheard puns, café banter, memes, and post-game
            reflections in a quiet chronological journal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => openNewComposer('everyday')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1F6E43] hover:bg-[#185835] text-white text-sm font-medium px-4 py-2.5 transition-colors whitespace-nowrap min-h-[42px]"
          >
            <Plus className="w-4 h-4" />
            Everyday Encounter
          </button>
          <button
            type="button"
            onClick={() => openNewComposer('gameplay_reflection')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-white text-sm font-medium px-4 py-2.5 transition-colors whitespace-nowrap min-h-[42px]"
          >
            <Plus className="w-4 h-4" />
            Gameplay Reflection
          </button>
        </div>
      </section>

      {savedNotice && (
        <div
          role="status"
          className="rounded-xl bg-[#E9F5EE] border border-[#BFE2CD] px-4 py-3 flex items-center justify-between gap-4 text-sm text-[#175232]"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#1F6E43] shrink-0" />
            <span className="font-medium">{savedNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setSavedNotice(null)}
            className="text-xs text-[#52525B] hover:text-[#18181B]"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Collapsible Notebook Composer */}
      {isComposerOpen && (
        <section
          aria-labelledby="diary-composer-heading"
          className="bg-white rounded-2xl border border-[#D4D4D8] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.05)]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
            <div>
              <h2
                id="diary-composer-heading"
                className="text-xl font-semibold text-[#18181B]"
              >
                {editingEntryId
                  ? 'Edit Diary Entry'
                  : 'Add a Page to Your Humor Diary'}
              </h2>
              <p className="text-sm text-[#52525B] mt-0.5">
                Choose whether you’re capturing an everyday moment or reflecting
                on a Joke A Round session.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {!editingEntryId && (
                <div className="flex items-center p-1 bg-[#F4F4F5] rounded-xl border border-[#E4E4E7]">
                  <button
                    type="button"
                    onClick={() => setEntryMode('everyday')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      entryMode === 'everyday'
                        ? 'bg-white text-[#18181B] shadow-xs'
                        : 'text-[#52525B]'
                    }`}
                  >
                    Everyday Encounter
                  </button>
                  <button
                    type="button"
                    onClick={() => setEntryMode('gameplay_reflection')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      entryMode === 'gameplay_reflection'
                        ? 'bg-white text-[#18181B] shadow-xs'
                        : 'text-[#52525B]'
                    }`}
                  >
                    Gameplay Reflection
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                aria-label="Close diary form"
                className="p-2 rounded-lg text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="mt-5 rounded-xl bg-[#F4F4F5] border border-[#18181B] p-3.5 text-sm text-[#18181B] font-medium"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSave} className="mt-6 space-y-5">
            {entryMode === 'everyday' ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="diary-ev-date"
                      className="block text-sm font-medium text-[#18181B] mb-1.5"
                    >
                      Date <span className="text-[#1F6E43]">*</span>
                    </label>
                    <input
                      id="diary-ev-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                      className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B] tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="diary-ev-location"
                      className="block text-sm font-medium text-[#18181B] mb-1.5"
                    >
                      Location or Context <span className="text-[#1F6E43]">*</span>
                    </label>
                    <input
                      id="diary-ev-location"
                      type="text"
                      value={locationOrContext}
                      onChange={(e) => setLocationOrContext(e.target.value)}
                      placeholder="e.g., Corner bakery, Slack thread, roommate kitchen"
                      className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="diary-ev-type"
                      className="block text-sm font-medium text-[#18181B] mb-1.5"
                    >
                      Humor Type
                    </label>
                    <select
                      id="diary-ev-type"
                      value={humorType}
                      onChange={(e) => setHumorType(e.target.value as HumorType)}
                      className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B]"
                    >
                      {HUMOR_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="diary-ev-quote"
                    className="block text-sm font-medium text-[#18181B] mb-1.5"
                  >
                    Original Joke, Funny Comment, Meme, or Interaction{' '}
                    <span className="text-[#1F6E43]">*</span>
                  </label>
                  <textarea
                    id="diary-ev-quote"
                    rows={3}
                    value={originalQuote}
                    onChange={(e) => setOriginalQuote(e.target.value)}
                    placeholder="Write down the exact line or describe the funny exchange..."
                    className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B] leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="diary-ev-interp"
                      className="block text-sm font-medium text-[#18181B] mb-1.5"
                    >
                      Initial Interpretation{' '}
                      <span className="text-[#1F6E43]">*</span>
                    </label>
                    <textarea
                      id="diary-ev-interp"
                      rows={2}
                      value={initialInterpretation}
                      onChange={(e) => setInitialInterpretation(e.target.value)}
                      placeholder="How did you first understand it?"
                      className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B]"
                    />
                  </div>
                  <div>
                    <span className="block text-sm font-medium text-[#18181B] mb-1.5">
                      Did You Understand It?
                    </span>
                    <div className="grid grid-cols-3 gap-2 p-1 bg-[#F4F4F5] rounded-xl border border-[#E4E4E7]">
                      {COMPREHENSION_LEVELS.map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setUnderstood(lvl)}
                          className={`py-2 px-3 text-sm font-medium rounded-lg transition-colors ${
                            understood === lvl
                              ? 'bg-white text-[#18181B] shadow-xs border border-[#D4D4D8]'
                              : 'text-[#52525B]'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="diary-ev-funny"
                      className="block text-sm font-medium text-[#18181B] mb-1.5"
                    >
                      What Made It Funny?
                    </label>
                    <textarea
                      id="diary-ev-funny"
                      rows={2}
                      value={whatMadeItFunny}
                      onChange={(e) => setWhatMadeItFunny(e.target.value)}
                      placeholder="Double meaning, timing, cultural twist..."
                      className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="diary-ev-response"
                      className="block text-sm font-medium text-[#18181B] mb-1.5"
                    >
                      How Did You Respond?
                    </label>
                    <textarea
                      id="diary-ev-response"
                      rows={2}
                      value={howResponded}
                      onChange={(e) => setHowResponded(e.target.value)}
                      placeholder="Did you laugh, ask a question, or joke back?"
                      className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                  <div>
                    <label
                      htmlFor="diary-ev-reflection"
                      className="block text-sm font-medium text-[#18181B] mb-1.5"
                    >
                      Personal Reflection
                    </label>
                    <textarea
                      id="diary-ev-reflection"
                      rows={3}
                      value={personalReflection}
                      onChange={(e) => setPersonalReflection(e.target.value)}
                      placeholder="How did this moment feel? Anything you'd like to remember?"
                      className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B]"
                    />
                  </div>

                  {/* Optional Image Upload */}
                  <div>
                    <span className="block text-sm font-medium text-[#18181B] mb-1.5">
                      Scrapbook Photo or Meme{' '}
                      <span className="text-xs font-normal text-[#71717A]">
                        (optional)
                      </span>
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageFile}
                      className="hidden"
                    />
                    {imageUrl ? (
                      <div className="rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] p-2.5 flex items-center gap-3">
                        <img
                          src={imageUrl}
                          alt="Uploaded diary snapshot"
                          referrerPolicy="no-referrer"
                          className="w-20 h-16 object-cover rounded-lg border border-[#E4E4E7]"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-[#18181B]">
                            Image attached
                          </p>
                          <div className="flex items-center gap-3 mt-1.5">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="text-xs font-medium text-[#1F6E43] hover:underline"
                            >
                              Replace
                            </button>
                            <button
                              type="button"
                              onClick={() => setImageUrl(undefined)}
                              className="text-xs font-medium text-[#52525B] hover:text-[#18181B] hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={imageUploading}
                        className="w-full rounded-xl border border-dashed border-[#D4D4D8] bg-[#FAFAFA] hover:bg-[#F4F4F5] px-4 py-5 text-center transition-colors flex flex-col items-center gap-1.5"
                      >
                        <ImagePlus className="w-5 h-5 text-[#52525B]" />
                        <span className="text-xs font-medium text-[#18181B]">
                          {imageUploading
                            ? 'Preparing image...'
                            : 'Attach a meme screenshot or photo'}
                        </span>
                        <span className="text-[11px] text-[#71717A]">
                          Saved locally in your journal
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="diary-gp-date"
                      className="block text-sm font-medium text-[#18181B] mb-1.5"
                    >
                      Date <span className="text-[#1F6E43]">*</span>
                    </label>
                    <input
                      id="diary-gp-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                      className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B] tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="diary-gp-session"
                      className="block text-sm font-medium text-[#18181B] mb-1.5"
                    >
                      Game Session <span className="text-[#1F6E43]">*</span>
                    </label>
                    <input
                      id="diary-gp-session"
                      type="text"
                      value={gameSession}
                      onChange={(e) => setGameSession(e.target.value)}
                      placeholder="e.g., Session 5 · Roommate Lounge"
                      className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="diary-gp-challenging"
                      className="block text-sm font-medium text-[#18181B] mb-1.5"
                    >
                      Most Challenging Humor Type
                    </label>
                    <select
                      id="diary-gp-challenging"
                      value={mostChallengingType}
                      onChange={(e) =>
                        setMostChallengingType(e.target.value as HumorType)
                      }
                      className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B]"
                    >
                      {HUMOR_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="diary-gp-funniest"
                    className="block text-sm font-medium text-[#18181B] mb-1.5"
                  >
                    Funniest Moment <span className="text-[#1F6E43]">*</span>
                  </label>
                  <textarea
                    id="diary-gp-funniest"
                    rows={2}
                    value={funniestMoment}
                    onChange={(e) => setFunniestMoment(e.target.value)}
                    placeholder="Which card, reaction, or table joke made everyone laugh hardest?"
                    className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="diary-gp-learned"
                    className="block text-sm font-medium text-[#18181B] mb-1.5"
                  >
                    Something New Learned{' '}
                    <span className="text-[#1F6E43]">*</span>
                  </label>
                  <textarea
                    id="diary-gp-learned"
                    rows={2}
                    value={somethingNewLearned}
                    onChange={(e) => setSomethingNewLearned(e.target.value)}
                    placeholder="An idiom, cultural cue, or tone pattern you noticed..."
                    className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="diary-gp-responded"
                      className="block text-sm font-medium text-[#18181B] mb-1.5"
                    >
                      How You Responded
                    </label>
                    <textarea
                      id="diary-gp-responded"
                      rows={2}
                      value={howResponded}
                      onChange={(e) => setHowResponded(e.target.value)}
                      placeholder="How did you jump into the conversation?"
                      className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="diary-gp-next"
                      className="block text-sm font-medium text-[#18181B] mb-1.5"
                    >
                      What You Would Try Differently Next Time
                    </label>
                    <textarea
                      id="diary-gp-next"
                      rows={2}
                      value={tryDifferentlyNextTime}
                      onChange={(e) => setTryDifferentlyNextTime(e.target.value)}
                      placeholder="One gentle experiment for your next game night..."
                      className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B]"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-[#D4D4D8] text-sm font-medium text-[#52525B] hover:text-[#18181B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#1F6E43] hover:bg-[#185835] text-white text-sm font-medium transition-colors"
              >
                {editingEntryId ? 'Save Changes' : 'Save to Diary'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Filter & Timeline Controls */}
      <section
        aria-label="Diary filters"
        className="bg-white rounded-2xl border border-[#E4E4E7] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Category Segmented Filter */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F4F4F5] rounded-xl border border-[#E4E4E7] self-start">
            {(
              [
                { id: 'all', label: 'All Entries' },
                { id: 'everyday', label: 'Everyday Encounters' },
                { id: 'gameplay_reflection', label: 'Gameplay Reflections' },
              ] as { id: CategoryFilter; label: string }[]
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  categoryFilter === cat.id
                    ? 'bg-white text-[#18181B] shadow-xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search + Sort */}
          <div className="flex flex-wrap items-center gap-3 flex-1 lg:justify-end">
            <div className="relative min-w-[210px] flex-1 lg:max-w-xs">
              <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search quotes, places, notes..."
                aria-label="Search diary entries"
                className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] pl-9 pr-3 py-2 text-xs text-[#18181B] placeholder:text-[#71717A]"
              />
            </div>

            <select
              value={humorTypeFilter}
              onChange={(e) =>
                setHumorTypeFilter(e.target.value as HumorType | 'All')
              }
              aria-label="Filter diary by humor type"
              className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-xs font-medium text-[#18181B]"
            >
              <option value="All">All Humor Types</option>
              {HUMOR_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))
              }
              className="px-3 py-2 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] whitespace-nowrap"
            >
              {sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}
            </button>
          </div>
        </div>

        {/* Date Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F4F4F5] text-xs">
          <div className="flex flex-wrap items-center gap-2 text-[#52525B]">
            <Calendar className="w-3.5 h-3.5" />
            <span>Date range:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="Diary from date"
              className="rounded-lg border border-[#D4D4D8] bg-[#FAFAFA] px-2.5 py-1 text-xs text-[#18181B] tabular-nums"
            />
            <span>to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="Diary to date"
              className="rounded-lg border border-[#D4D4D8] bg-[#FAFAFA] px-2.5 py-1 text-xs text-[#18181B] tabular-nums"
            />
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[#71717A] tabular-nums">
              {filteredEntries.length} of {entries.length} entries
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setHumorTypeFilter('All');
                  setDateFrom('');
                  setDateTo('');
                  setSearchQuery('');
                }}
                className="inline-flex items-center gap-1 text-[#1F6E43] font-medium hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Chronological Scrapbook Timeline */}
      {entries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4D4D8] bg-white p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E9F5EE] text-[#1F6E43] flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-semibold text-[#18181B]">
            Your Humor Diary is a blank page
          </h2>
          <p className="text-sm text-[#52525B] max-w-md mx-auto leading-relaxed">
            Whenever you overhear a funny remark in daily life or finish a
            meaningful Joke A Round session, jot it down here to build your
            personal scrapbook.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => openNewComposer('everyday')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F6E43] text-white text-sm font-medium px-4 py-2.5"
            >
              <Plus className="w-4 h-4" />
              Add Everyday Encounter
            </button>
            <button
              type="button"
              onClick={() => openNewComposer('gameplay_reflection')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#18181B] text-white text-sm font-medium px-4 py-2.5"
            >
              <Plus className="w-4 h-4" />
              Add Gameplay Reflection
            </button>
          </div>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-10 text-center space-y-2">
          <h2 className="text-lg font-semibold text-[#18181B]">
            No diary pages match your filters
          </h2>
          <p className="text-sm text-[#52525B]">
            Try clearing the date filter or switching back to All Entries.
          </p>
        </div>
      ) : (
        <div className="relative pl-6 sm:pl-9 space-y-8 before:content-[''] before:absolute before:left-2.5 sm:before:left-3.5 before:top-3 before:bottom-3 before:w-px before:bg-[#D4D4D8]">
          {filteredEntries.map((entry) => {
            const isDeleting = confirmDeleteId === entry.id;
            const isEveryday = entry.entryType === 'everyday';

            return (
              <div key={entry.id} className="relative">
                {/* Timeline Marker */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[19px] sm:-left-[27px] top-6 w-3 h-3 rounded-full border-2 border-[#FAFAFA] ${
                    isEveryday ? 'bg-[#1F6E43]' : 'bg-[#18181B]'
                  }`}
                />

                <article
                  className={`rounded-2xl border border-[#E4E4E7] p-6 sm:p-7 shadow-[0_2px_10px_rgba(0,0,0,0.02)] ${
                    isEveryday ? 'bg-white' : 'bg-[#FAFAFA]'
                  }`}
                >
                  {/* Top Metadata & Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F4F4F5]">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#52525B]">
                      <time
                        dateTime={entry.date}
                        className="font-mono font-semibold text-[#18181B] tabular-nums"
                      >
                        {formatDisplayDate(entry.date)}
                      </time>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          isEveryday ? 'text-[#1F6E43]' : 'text-[#18181B]'
                        }`}
                      >
                        {isEveryday
                          ? 'Everyday Humor Encounter'
                          : 'Gameplay Reflection'}
                      </span>
                      <span aria-hidden="true">·</span>
                      {isEveryday ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#71717A]" />
                          {entry.locationOrContext}
                        </span>
                      ) : (
                        <span>{entry.gameSession}</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {isDeleting ? (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-[#18181B] font-medium">
                            Remove entry?
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteEntry(entry.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#18181B] text-white font-medium"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1 rounded-lg border border-[#D4D4D8] text-[#52525B]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditComposer(entry)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5]"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(entry.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {isEveryday ? (
                    <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      <div
                        className={
                          entry.imageUrl
                            ? 'lg:col-span-8 space-y-5'
                            : 'lg:col-span-12 space-y-5'
                        }
                      >
                        {/* Scrapbook Quote Block */}
                        <blockquote className="font-editorial italic text-xl sm:text-2xl text-[#18181B] leading-snug">
                          “{entry.originalQuote}”
                        </blockquote>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#52525B]">
                          <span>
                            Style:{' '}
                            <strong className="font-semibold text-[#18181B]">
                              {entry.humorType}
                            </strong>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-semibold ${
                              getComprehensionMeta(entry.understood).textClass
                            }`}
                          >
                            Understood: {entry.understood}
                          </span>
                        </div>

                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm">
                          <div className="bg-[#FAFAFA] rounded-xl p-4 border border-[#E4E4E7]">
                            <dt className="text-xs font-medium text-[#71717A] mb-1">
                              Initial Interpretation
                            </dt>
                            <dd className="text-[#18181B] leading-relaxed">
                              {entry.initialInterpretation}
                            </dd>
                          </div>
                          <div className="bg-[#FAFAFA] rounded-xl p-4 border border-[#E4E4E7]">
                            <dt className="text-xs font-medium text-[#71717A] mb-1">
                              What Made It Funny
                            </dt>
                            <dd className="text-[#18181B] leading-relaxed">
                              {entry.whatMadeItFunny}
                            </dd>
                          </div>
                          <div className="bg-[#E9F5EE]/70 rounded-xl p-4 border border-[#C2E2CE]">
                            <dt className="text-xs font-medium text-[#1F6E43] mb-1">
                              How I Responded
                            </dt>
                            <dd className="text-[#18181B] leading-relaxed">
                              {entry.howResponded}
                            </dd>
                          </div>
                          <div className="bg-[#F4F4F5] rounded-xl p-4 border border-[#E4E4E7]">
                            <dt className="text-xs font-medium text-[#3F3F46] mb-1">
                              Personal Reflection
                            </dt>
                            <dd className="text-[#18181B] leading-relaxed">
                              {entry.personalReflection}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      {entry.imageUrl && (
                        <figure className="lg:col-span-4 bg-[#FAFAFA] p-2.5 rounded-2xl border border-[#E4E4E7] shadow-xs">
                          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F4F4F5]">
                            <img
                              src={entry.imageUrl}
                              alt={`Illustration or snapshot for ${entry.locationOrContext}`}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <figcaption className="text-[11px] text-[#52525B] italic mt-2 px-1">
                            Snapshot · {entry.locationOrContext}
                          </figcaption>
                        </figure>
                      )}
                    </div>
                  ) : (
                    <div className="mt-5 space-y-5">
                      <div>
                        <span className="text-xs font-medium text-[#52525B]">
                          Funniest Moment · Most Challenging:{' '}
                          <strong className="text-[#18181B]">
                            {entry.mostChallengingType}
                          </strong>
                        </span>
                        <p className="font-editorial text-xl text-[#18181B] leading-snug mt-1.5">
                          {entry.funniestMoment}
                        </p>
                      </div>

                      <dl className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="bg-[#E9F5EE]/70 rounded-xl p-4 border border-[#C2E2CE]">
                          <dt className="text-xs font-medium text-[#1F6E43] mb-1">
                            Something New Learned
                          </dt>
                          <dd className="text-[#18181B] leading-relaxed">
                            {entry.somethingNewLearned}
                          </dd>
                        </div>
                        <div className="bg-white rounded-xl p-4 border border-[#E4E4E7]">
                          <dt className="text-xs font-medium text-[#71717A] mb-1">
                            How I Responded
                          </dt>
                          <dd className="text-[#18181B] leading-relaxed">
                            {entry.howResponded}
                          </dd>
                        </div>
                        <div className="bg-[#F4F4F5] rounded-xl p-4 border border-[#E4E4E7]">
                          <dt className="text-xs font-medium text-[#3F3F46] mb-1">
                            Try Differently Next Time
                          </dt>
                          <dd className="text-[#18181B] leading-relaxed">
                            {entry.tryDifferentlyNextTime}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  )}
                </article>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
