import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import heroJokeARoundImg from '../assets/images/hero_joke_a_round_deck_1797276024967.jpg';
import {
  COMPREHENSION_LEVELS,
  CONFIDENCE_LABELS,
  ComprehensionLevel,
  ConfidenceScale,
  GameplayRecord,
  HINT_TYPES,
  HUMOR_TYPES,
  HintType,
  HumorType,
} from '../types/humor';
import {
  formatDisplayDate,
  getComprehensionMeta,
} from '../utils/humorFormatting';

interface GameplayTrackerProps {
  records: GameplayRecord[];
  userId: string;
  onSaveRecord: (record: GameplayRecord) => void;
  onDeleteRecord: (id: string) => void;
  onNavigateProgress: () => void;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const GameplayTracker: React.FC<GameplayTrackerProps> = ({
  records,
  userId,
  onSaveRecord,
  onDeleteRecord,
  onNavigateProgress,
}) => {
  const existingSessions = useMemo(() => {
    const unique = Array.from(
      new Set(records.map((r) => r.sessionLabel).filter(Boolean))
    );
    return unique;
  }, [records]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [date, setDate] = useState<string>(getTodayIso);
  const [sessionLabel, setSessionLabel] = useState<string>(
    existingSessions[0] || 'Session · Joke A Round Night'
  );
  const [humorType, setHumorType] = useState<HumorType>('Pun');
  const [comprehension, setComprehension] = useState<ComprehensionLevel>('Yes');
  const [initialInterpretation, setInitialInterpretation] = useState<string>('');
  const [hintsUsed, setHintsUsed] = useState<HintType[]>(['None']);
  const [confidence, setConfidence] = useState<ConfidenceScale>(3);
  const [reflection, setReflection] = useState<string>('');

  const [formError, setFormError] = useState<string | null>(null);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(
    null
  );

  // History filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<HumorType | 'All'>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const toggleHint = (hint: HintType) => {
    setHintsUsed((prev) => {
      if (hint === 'None') {
        return ['None'];
      }
      const withoutNone = prev.filter((h) => h !== 'None');
      if (withoutNone.includes(hint)) {
        const next = withoutNone.filter((h) => h !== hint);
        return next.length === 0 ? ['None'] : next;
      }
      return [...withoutNone, hint];
    });
  };

  const resetFormFields = (keepSessionContext: boolean) => {
    setEditingId(null);
    if (!keepSessionContext) {
      setDate(getTodayIso());
      setSessionLabel('Session · Joke A Round Night');
    }
    setHumorType('Pun');
    setComprehension('Yes');
    setInitialInterpretation('');
    setHintsUsed(['None']);
    setConfidence(3);
    setReflection('');
    setFormError(null);
  };

  const handleSubmit = (addAnotherInSession: boolean) => {
    if (!date) {
      setFormError('Please select the date of your game round.');
      return;
    }
    if (!initialInterpretation.trim()) {
      setFormError(
        'Please share a brief note about your initial interpretation of the humor.'
      );
      return;
    }

    const nowIso = new Date().toISOString();
    const existing = editingId
      ? records.find((r) => r.id === editingId)
      : undefined;

    const record: GameplayRecord = {
      id: existing
        ? existing.id
        : `gp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId,
      date,
      sessionLabel: sessionLabel.trim() || 'Joke A Round Session',
      humorType,
      comprehension,
      initialInterpretation: initialInterpretation.trim(),
      hintsUsed: hintsUsed.length > 0 ? hintsUsed : ['None'],
      confidence,
      reflection: reflection.trim() || undefined,
      createdAt: existing ? existing.createdAt : nowIso,
      updatedAt: nowIso,
    };

    onSaveRecord(record);

    if (editingId) {
      setConfirmationMessage('Updated your gameplay round.');
      resetFormFields(false);
    } else if (addAnotherInSession) {
      setConfirmationMessage(
        `Saved round to "${record.sessionLabel}". Ready for the next card.`
      );
      resetFormFields(true);
    } else {
      setConfirmationMessage(
        'Gameplay round saved and synced with your progress dashboard.'
      );
      resetFormFields(false);
    }
  };

  const handleEdit = (record: GameplayRecord) => {
    setEditingId(record.id);
    setDate(record.date);
    setSessionLabel(record.sessionLabel);
    setHumorType(record.humorType);
    setComprehension(record.comprehension);
    setInitialInterpretation(record.initialInterpretation);
    setHintsUsed(record.hintsUsed.length > 0 ? record.hintsUsed : ['None']);
    setConfidence(record.confidence);
    setReflection(record.reflection || '');
    setFormError(null);
    setConfirmationMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((r) => {
      if (filterType !== 'All' && r.humorType !== filterType) return false;
      if (!q) return true;
      return (
        r.sessionLabel.toLowerCase().includes(q) ||
        r.initialInterpretation.toLowerCase().includes(q) ||
        (r.reflection && r.reflection.toLowerCase().includes(q)) ||
        r.humorType.toLowerCase().includes(q)
      );
    });
  }, [records, filterType, searchQuery]);

  return (
    <div className="space-y-10">
      {/* Editorial Intro Band */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border-b border-[#E4E4E7] pb-8">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-3">
          <p className="text-xs font-medium tracking-wide text-[#52525B]">
            Joke A Round Companion · Round-by-Round Log
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#18181B] tracking-tight leading-tight text-balance">
            Capture each round of Joke A Round while the table banter is fresh.
          </h1>
          <p className="text-base text-[#52525B] leading-relaxed max-w-2xl">
            Record how you read a joke, which hints helped, and how confident you
            felt. Every entry updates your progress trends—no grades, just
            curiosity.
          </p>
        </div>
        <div className="lg:col-span-5">
          <div className="h-full min-h-[190px] max-h-[230px] rounded-2xl overflow-hidden border border-[#E4E4E7] bg-[#F4F4F5]">
            <img
              src={heroJokeARoundImg}
              alt="Illustration of the Joke A Round card deck beside a white notebook and black pen"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Main Two-Column Tracker & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Structured Round Form */}
        <section
          aria-labelledby="gameplay-form-heading"
          className="lg:col-span-5 bg-white rounded-2xl border border-[#E4E4E7] p-6 sm:p-7 shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
        >
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
            <div>
              <h2
                id="gameplay-form-heading"
                className="text-xl font-semibold text-[#18181B]"
              >
                {editingId ? 'Edit Gameplay Round' : 'Record a Gameplay Round'}
              </h2>
              <p className="text-sm text-[#52525B] mt-1">
                {editingId
                  ? 'Update any details from this round below.'
                  : 'Log one card or add several rounds from the same session.'}
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={() => resetFormFields(false)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] hover:text-[#18181B] px-2.5 py-1.5 rounded-lg border border-[#E4E4E7] transition-colors whitespace-nowrap shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                Cancel Edit
              </button>
            )}
          </div>

          {confirmationMessage && (
            <div
              role="status"
              className="mt-5 rounded-xl bg-[#E9F5EE] border border-[#BFE2CD] p-4 flex flex-col gap-2.5"
            >
              <div className="flex items-start gap-2.5 text-sm text-[#175232]">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#1F6E43]" />
                <span className="font-medium">{confirmationMessage}</span>
              </div>
              <div className="flex items-center gap-4 pl-6 text-xs">
                <button
                  type="button"
                  onClick={onNavigateProgress}
                  className="font-semibold text-[#1F6E43] underline underline-offset-4 hover:text-[#14472B]"
                >
                  View updated dashboard
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmationMessage(null)}
                  className="text-[#52525B] hover:text-[#18181B]"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="mt-5 rounded-xl bg-[#F4F4F5] border border-[#18181B] p-3.5 text-sm text-[#18181B] font-medium"
            >
              {formError}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit(false);
            }}
            className="mt-6 space-y-6"
          >
            {/* Date & Session */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="gp-date"
                  className="block text-sm font-medium text-[#18181B] mb-1.5"
                >
                  Date <span className="text-[#1F6E43]">*</span>
                </label>
                <input
                  id="gp-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1F6E43]/25 focus:border-[#1F6E43]"
                />
              </div>
              <div>
                <label
                  htmlFor="gp-session"
                  className="block text-sm font-medium text-[#18181B] mb-1.5"
                >
                  Game Session
                </label>
                <input
                  id="gp-session"
                  type="text"
                  list="session-suggestions"
                  value={sessionLabel}
                  onChange={(e) => setSessionLabel(e.target.value)}
                  placeholder="e.g., Session 6 · Friday Night"
                  className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#1F6E43]/25 focus:border-[#1F6E43]"
                />
                <datalist id="session-suggestions">
                  {existingSessions.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>
            </div>

            {/* Humor Type */}
            <div>
              <label
                htmlFor="gp-humor-type"
                className="block text-sm font-medium text-[#18181B] mb-2"
              >
                Humor Type <span className="text-[#1F6E43]">*</span>
              </label>
              <div
                id="gp-humor-type"
                className="grid grid-cols-2 gap-2"
                role="radiogroup"
                aria-label="Humor type"
              >
                {HUMOR_TYPES.map((type) => {
                  const active = humorType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setHumorType(type)}
                      aria-pressed={active}
                      className={`px-3 py-2 text-left text-xs font-medium rounded-xl border transition-colors min-h-[40px] ${
                        active
                          ? 'bg-[#1F6E43] text-white border-[#1F6E43]'
                          : 'bg-[#FAFAFA] text-[#18181B] border-[#E4E4E7] hover:bg-[#F4F4F5]'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Comprehension Accuracy */}
            <div>
              <span className="block text-sm font-medium text-[#18181B] mb-2">
                Comprehension Accuracy <span className="text-[#1F6E43]">*</span>
              </span>
              <div className="grid grid-cols-3 gap-2 p-1 bg-[#F4F4F5] rounded-xl border border-[#E4E4E7]">
                {COMPREHENSION_LEVELS.map((level) => {
                  const active = comprehension === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setComprehension(level)}
                      aria-pressed={active}
                      className={`py-2 px-3 text-sm font-medium rounded-lg transition-colors whitespace-nowrap min-h-[40px] ${
                        active
                          ? 'bg-white text-[#18181B] shadow-xs border border-[#D4D4D8]'
                          : 'text-[#52525B] hover:text-[#18181B]'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Initial Interpretation */}
            <div>
              <label
                htmlFor="gp-interpretation"
                className="block text-sm font-medium text-[#18181B] mb-1.5"
              >
                Initial Interpretation <span className="text-[#1F6E43]">*</span>
              </label>
              <textarea
                id="gp-interpretation"
                rows={3}
                value={initialInterpretation}
                onChange={(e) => {
                  setInitialInterpretation(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="What did you think the joke or card meant at first glance?"
                className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1F6E43]/25 focus:border-[#1F6E43]"
              />
            </div>

            {/* Hint Usage (Multiple Selections) */}
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-sm font-medium text-[#18181B]">
                  Hint Usage <span className="text-[#1F6E43]">*</span>
                </span>
                <span className="text-xs text-[#71717A]">
                  Select all that helped
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {HINT_TYPES.map((hint) => {
                  const selected = hintsUsed.includes(hint);
                  return (
                    <button
                      key={hint}
                      type="button"
                      onClick={() => toggleHint(hint)}
                      aria-pressed={selected}
                      className={`px-3 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap min-h-[40px] ${
                        selected
                          ? 'bg-[#E9F5EE] text-[#175232] border-[#A7D7BC]'
                          : 'bg-[#FAFAFA] text-[#52525B] border-[#E4E4E7] hover:text-[#18181B]'
                      }`}
                    >
                      {selected ? `✓ ${hint}` : hint}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Confidence Level 1-5 */}
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-sm font-medium text-[#18181B]">
                  Confidence Level <span className="text-[#1F6E43]">*</span>
                </span>
                <span className="text-xs font-medium text-[#1F6E43] tabular-nums">
                  {confidence}/5 · {CONFIDENCE_LABELS[confidence]}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {([1, 2, 3, 4, 5] as ConfidenceScale[]).map((value) => {
                  const active = confidence === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setConfidence(value)}
                      aria-pressed={active}
                      aria-label={`Confidence ${value} out of 5: ${CONFIDENCE_LABELS[value]}`}
                      className={`py-2.5 rounded-xl border text-sm font-mono font-semibold tabular-nums transition-colors min-h-[44px] ${
                        active
                          ? 'bg-[#18181B] text-white border-[#18181B]'
                          : 'bg-[#FAFAFA] text-[#52525B] border-[#E4E4E7] hover:bg-[#F4F4F5]'
                      }`}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Reflection */}
            <div>
              <label
                htmlFor="gp-reflection"
                className="block text-sm font-medium text-[#18181B] mb-1.5"
              >
                Reflection{' '}
                <span className="text-xs font-normal text-[#71717A]">
                  (optional)
                </span>
              </label>
              <textarea
                id="gp-reflection"
                rows={2}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="Any takeaway, phrase to remember, or table reaction?"
                className="w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1F6E43]/25 focus:border-[#1F6E43]"
              />
            </div>

            {/* Form Actions */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F6E43] hover:bg-[#185835] text-white font-medium text-sm px-5 py-3 transition-colors whitespace-nowrap min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                {editingId ? 'Save Changes' : 'Save Round'}
              </button>
              {!editingId && (
                <button
                  type="button"
                  onClick={() => handleSubmit(true)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#F4F4F5] hover:bg-[#E4E4E7] text-[#18181B] border border-[#D4D4D8] font-medium text-sm px-4 py-3 transition-colors whitespace-nowrap min-h-[44px]"
                >
                  Save & Add Another
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Right: Previous Gameplay Records */}
        <section
          aria-labelledby="gameplay-history-heading"
          className="lg:col-span-7 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2
                id="gameplay-history-heading"
                className="text-2xl font-semibold text-[#18181B]"
              >
                Previous Gameplay Records
              </h2>
              <p className="text-sm text-[#52525B] mt-1 tabular-nums">
                Showing {filteredRecords.length} of {records.length} logged rounds
              </p>
            </div>
            {(searchQuery || filterType !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilterType('All');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1F6E43] hover:underline whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset filters
              </button>
            )}
          </div>

          {/* Search & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sessions, interpretations, or notes..."
                aria-label="Search gameplay records"
                className="w-full rounded-xl border border-[#E4E4E7] bg-white pl-10 pr-4 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#1F6E43]/25 focus:border-[#1F6E43]"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as HumorType | 'All')}
              aria-label="Filter by humor type"
              className="rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2.5 text-sm text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#1F6E43]/25 focus:border-[#1F6E43] min-h-[42px]"
            >
              <option value="All">All Humor Types</option>
              {HUMOR_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Records List or Empty State */}
          {records.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D4D4D8] bg-white p-10 text-center space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#E9F5EE] text-[#1F6E43] flex items-center justify-center mx-auto">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-[#18181B]">
                No gameplay rounds logged yet
              </h3>
              <p className="text-sm text-[#52525B] max-w-md mx-auto leading-relaxed">
                Start your first Joke A Round log on the left. Once you save a
                round, it will appear here and populate your progress insights.
              </p>
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E4E7] bg-white p-8 text-center space-y-2">
              <p className="text-base font-medium text-[#18181B]">
                No rounds match your current search
              </p>
              <p className="text-sm text-[#52525B]">
                Try clearing the search box or choosing a different humor type.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRecords.map((record) => {
                const compMeta = getComprehensionMeta(record.comprehension);
                const isDeleting = confirmDeleteId === record.id;

                return (
                  <article
                    key={record.id}
                    className="bg-white rounded-2xl border border-[#E4E4E7] p-5 sm:p-6 shadow-[0_1px_4px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_4px_14px_rgba(0,0,0,0.05)]"
                  >
                    {/* Clean Unboxed Metadata Line */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F4F4F5]">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#52525B]">
                        <time
                          dateTime={record.date}
                          className="font-mono font-medium text-[#18181B] tabular-nums"
                        >
                          {formatDisplayDate(record.date)}
                        </time>
                        <span aria-hidden="true">·</span>
                        <span>{record.sessionLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#1F6E43]">
                          {record.humorType}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {isDeleting ? (
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-[#18181B] font-medium">
                              Delete round?
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteRecord(record.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#18181B] text-white font-medium hover:bg-[#27272A] transition-colors"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 rounded-lg border border-[#D4D4D8] text-[#52525B] hover:text-[#18181B] transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleEdit(record)}
                              aria-label={`Edit ${record.humorType} round from ${record.date}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(record.id)}
                              aria-label={`Delete ${record.humorType} round from ${record.date}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Interpretation & Reflection */}
                    <div className="mt-4 space-y-3">
                      <p className="text-[15px] text-[#18181B] leading-relaxed">
                        {record.initialInterpretation}
                      </p>

                      {record.reflection && (
                        <p className="text-sm text-[#52525B] leading-relaxed bg-[#FAFAFA] rounded-xl px-4 py-3 border border-[#E4E4E7]">
                          <span className="font-medium text-[#18181B]">
                            Reflection:{' '}
                          </span>
                          {record.reflection}
                        </p>
                      )}
                    </div>

                    {/* Structured Bottom Summary Row */}
                    <dl className="mt-4 pt-3 border-t border-[#F4F4F5] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <dt className="text-[#71717A] mb-0.5">Comprehension</dt>
                        <dd className={`font-semibold ${compMeta.textClass}`}>
                          {compMeta.label}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#71717A] mb-0.5">Confidence</dt>
                        <dd className="font-mono font-semibold text-[#18181B] tabular-nums">
                          {record.confidence}/5 ·{' '}
                          <span className="font-sans font-normal text-[#52525B]">
                            {CONFIDENCE_LABELS[record.confidence]}
                          </span>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#71717A] mb-0.5">Hints Used</dt>
                        <dd className="font-medium text-[#18181B]">
                          {record.hintsUsed.join(', ')}
                        </dd>
                      </div>
                    </dl>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
