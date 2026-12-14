import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Compass,
  HeartHandshake,
  Lightbulb,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import {
  GameplayRecord,
  HINT_TYPES,
  HUMOR_TYPES,
  HintType,
  HumorType,
} from '../types/humor';
import {
  formatDisplayDate,
  getHumorTypeTint,
} from '../utils/humorFormatting';

interface ProgressDashboardProps {
  records: GameplayRecord[];
  onNavigateGameplay: () => void;
}

type DatePreset = 'all' | '7d' | '14d' | '30d' | 'custom';

function shiftDays(baseIso: string, deltaDays: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  records,
  onNavigateGameplay,
}) => {
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [customStart, setCustomStart] = useState<string>('');
  const [customEnd, setCustomEnd] = useState<string>('');
  const [selectedHumorType, setSelectedHumorType] = useState<HumorType | 'All'>(
    'All'
  );
  const [hoveredTrendId, setHoveredTrendId] = useState<string | null>(null);

  const latestRecordDate = useMemo(() => {
    if (records.length === 0) return new Date().toISOString().slice(0, 10);
    return records.reduce(
      (max, r) => (r.date > max ? r.date : max),
      records[0].date
    );
  }, [records]);

  const filteredRecords = useMemo(() => {
    let startBound = '';
    let endBound = '';

    if (datePreset === '7d') {
      startBound = shiftDays(latestRecordDate, -7);
      endBound = latestRecordDate;
    } else if (datePreset === '14d') {
      startBound = shiftDays(latestRecordDate, -14);
      endBound = latestRecordDate;
    } else if (datePreset === '30d') {
      startBound = shiftDays(latestRecordDate, -30);
      endBound = latestRecordDate;
    } else if (datePreset === 'custom') {
      startBound = customStart;
      endBound = customEnd;
    }

    return records.filter((r) => {
      if (selectedHumorType !== 'All' && r.humorType !== selectedHumorType) {
        return false;
      }
      if (startBound && r.date < startBound) return false;
      if (endBound && r.date > endBound) return false;
      return true;
    });
  }, [records, datePreset, customStart, customEnd, selectedHumorType, latestRecordDate]);

  const chronologicalRecords = useMemo(() => {
    return [...filteredRecords].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.createdAt.localeCompare(b.createdAt);
    });
  }, [filteredRecords]);

  // Core KPIs
  const metrics = useMemo(() => {
    const total = filteredRecords.length;
    if (total === 0) {
      return {
        total: 0,
        sessionsCount: 0,
        yesCount: 0,
        partiallyCount: 0,
        noCount: 0,
        accuracyRate: 0,
        avgConfidence: 0,
        confidenceDelta: 0,
        exploredTypesCount: 0,
      };
    }

    const yesCount = filteredRecords.filter((r) => r.comprehension === 'Yes').length;
    const partiallyCount = filteredRecords.filter(
      (r) => r.comprehension === 'Partially'
    ).length;
    const noCount = filteredRecords.filter((r) => r.comprehension === 'No').length;
    const accuracyRate = Math.round(((yesCount + partiallyCount * 0.5) / total) * 100);

    const avgConfidence =
      filteredRecords.reduce((sum, r) => sum + r.confidence, 0) / total;

    const sessionsCount = new Set(
      filteredRecords.map((r) => r.sessionLabel)
    ).size;

    const exploredTypesCount = new Set(
      filteredRecords.map((r) => r.humorType)
    ).size;

    let confidenceDelta = 0;
    if (chronologicalRecords.length >= 4) {
      const mid = Math.floor(chronologicalRecords.length / 2);
      const firstHalf = chronologicalRecords.slice(0, mid);
      const secondHalf = chronologicalRecords.slice(mid);
      const firstAvg =
        firstHalf.reduce((s, r) => s + r.confidence, 0) / firstHalf.length;
      const secondAvg =
        secondHalf.reduce((s, r) => s + r.confidence, 0) / secondHalf.length;
      confidenceDelta = Number((secondAvg - firstAvg).toFixed(1));
    }

    return {
      total,
      sessionsCount,
      yesCount,
      partiallyCount,
      noCount,
      accuracyRate,
      avgConfidence,
      confidenceDelta,
      exploredTypesCount,
    };
  }, [filteredRecords, chronologicalRecords]);

  // Humor Type Distribution
  const typeDistribution = useMemo(() => {
    const map = new Map<
      HumorType,
      { count: number; yesCount: number; confSum: number }
    >();
    HUMOR_TYPES.forEach((t) =>
      map.set(t, { count: 0, yesCount: 0, confSum: 0 })
    );

    filteredRecords.forEach((r) => {
      const current = map.get(r.humorType)!;
      current.count += 1;
      if (r.comprehension === 'Yes') current.yesCount += 1;
      current.confSum += r.confidence;
    });

    const items = HUMOR_TYPES.map((type) => {
      const data = map.get(type)!;
      return {
        type,
        count: data.count,
        yesCount: data.yesCount,
        avgConfidence: data.count > 0 ? data.confSum / data.count : 0,
        share:
          filteredRecords.length > 0
            ? Math.round((data.count / filteredRecords.length) * 100)
            : 0,
      };
    }).sort((a, b) => b.count - a.count);

    return items;
  }, [filteredRecords]);

  // Hint Usage Distribution
  const hintDistribution = useMemo(() => {
    const counts = new Map<HintType, number>();
    HINT_TYPES.forEach((h) => counts.set(h, 0));
    filteredRecords.forEach((r) => {
      r.hintsUsed.forEach((h) => {
        counts.set(h, (counts.get(h) || 0) + 1);
      });
    });

    const totalMentions = Array.from(counts.values()).reduce(
      (sum, c) => sum + c,
      0
    );

    return HINT_TYPES.map((hint) => {
      const count = counts.get(hint) || 0;
      const pctOfRecords =
        filteredRecords.length > 0
          ? Math.round((count / filteredRecords.length) * 100)
          : 0;
      return {
        hint,
        count,
        pctOfRecords,
        shareOfHints:
          totalMentions > 0 ? Math.round((count / totalMentions) * 100) : 0,
      };
    }).sort((a, b) => b.count - a.count);
  }, [filteredRecords]);

  // Supportive, Non-Judgmental Learning Insights
  const supportiveInsights = useMemo(() => {
    if (filteredRecords.length === 0) return [];

    const insights: {
      id: string;
      title: string;
      body: string;
      tone: 'green' | 'neutral' | 'charcoal';
    }[] = [];

    // 1. Strongest humor type
    const activeTypes = typeDistribution.filter((t) => t.count > 0);
    if (activeTypes.length > 0) {
      const strongest = [...activeTypes].sort(
        (a, b) => b.avgConfidence - a.avgConfidence || b.count - a.count
      )[0];
      insights.push({
        id: 'strength',
        title: `Natural comfort with ${strongest.type}`,
        body: `Across ${strongest.count} ${
          strongest.count === 1 ? 'encounter' : 'encounters'
        }, your average confidence in ${strongest.type.toLowerCase()} sits at ${strongest.avgConfidence.toFixed(
          1
        )}/5. This is a great anchor to build on during lively Joke A Round sessions.`,
        tone: 'green',
      });
    }

    // 2. Growth or confidence trend
    if (chronologicalRecords.length >= 4) {
      const mid = Math.floor(chronologicalRecords.length / 2);
      const early = chronologicalRecords.slice(0, mid);
      const recent = chronologicalRecords.slice(mid);
      const earlyHintFree = early.filter((r) =>
        r.hintsUsed.includes('None')
      ).length;
      const recentHintFree = recent.filter((r) =>
        r.hintsUsed.includes('None')
      ).length;

      if (metrics.confidenceDelta > 0) {
        insights.push({
          id: 'growth',
          title: `Growing ease over time (+${metrics.confidenceDelta.toFixed(1)} confidence)`,
          body: `Your confidence moved upward in recent rounds${
            recentHintFree > earlyHintFree
              ? `, and you needed fewer hints (${recentHintFree} hint-free rounds recently vs. ${earlyHintFree} earlier)`
              : ''
          }. Slowing down to notice tone and delivery is paying off.`,
          tone: 'neutral',
        });
      } else {
        insights.push({
          id: 'steady',
          title: 'Steady curiosity across sessions',
          body: `You’ve logged ${filteredRecords.length} rounds across ${metrics.sessionsCount} game ${
            metrics.sessionsCount === 1 ? 'session' : 'sessions'
          }. Revisiting tricky moments right after a round helps new idioms stick naturally.`,
          tone: 'neutral',
        });
      }
    }

    // 3. Helpful hint pattern & gentle exploration suggestion
    const topHelperHint = hintDistribution.find(
      (h) => h.hint !== 'None' && h.count > 0
    );
    const unexploredTypes = typeDistribution
      .filter((t) => t.count === 0)
      .map((t) => t.type);

    if (unexploredTypes.length > 0) {
      insights.push({
        id: 'explore',
        title: `Room to explore: ${unexploredTypes.slice(0, 2).join(' & ')}`,
        body: `You’ve explored ${metrics.exploredTypesCount} of ${
          HUMOR_TYPES.length
        } humor styles so far. Next game night, keep an ear out for ${unexploredTypes
          .slice(0, 2)
          .join(' or ')}${
          topHelperHint
            ? `—and leaning on ${topHelperHint.hint.toLowerCase()} hints has been your favorite unlock.`
            : '.'
        }`,
        tone: 'charcoal',
      });
    } else if (topHelperHint) {
      insights.push({
        id: 'hints',
        title: `${topHelperHint.hint} cues are your favorite unlock`,
        body: `You used ${topHelperHint.hint.toLowerCase()} hints in ${
          topHelperHint.count
        } rounds (${topHelperHint.pctOfRecords}% of this view). Asking friends about ${topHelperHint.hint.toLowerCase()} is a smart, conversational way to learn American humor in real time.`,
        tone: 'charcoal',
      });
    }

    return insights;
  }, [
    filteredRecords,
    typeDistribution,
    chronologicalRecords,
    metrics,
    hintDistribution,
  ]);

  const hasActiveFilters =
    datePreset !== 'all' || selectedHumorType !== 'All';

  const resetFilters = () => {
    setDatePreset('all');
    setCustomStart('');
    setCustomEnd('');
    setSelectedHumorType('All');
  };

  // Chart geometry for Confidence Trend
  const chartWidth = 680;
  const chartHeight = 230;
  const padLeft = 38;
  const padRight = 22;
  const padTop = 20;
  const padBottom = 34;
  const innerW = chartWidth - padLeft - padRight;
  const innerH = chartHeight - padTop - padBottom;

  const trendPoints = useMemo(() => {
    const n = chronologicalRecords.length;
    return chronologicalRecords.map((rec, idx) => {
      const x =
        n === 1 ? padLeft + innerW / 2 : padLeft + (idx / (n - 1)) * innerW;
      const y = padTop + ((5 - rec.confidence) / 4) * innerH;
      return { rec, x, y, idx };
    });
  }, [chronologicalRecords, innerW, innerH]);

  const linePath = useMemo(() => {
    if (trendPoints.length === 0) return '';
    return trendPoints
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
  }, [trendPoints]);

  const areaPath = useMemo(() => {
    if (trendPoints.length < 2) return '';
    const first = trendPoints[0];
    const last = trendPoints[trendPoints.length - 1];
    const baseline = padTop + innerH;
    return `${linePath} L ${last.x.toFixed(1)} ${baseline.toFixed(1)} L ${first.x.toFixed(1)} ${baseline.toFixed(1)} Z`;
  }, [trendPoints, linePath, innerH]);

  const activeHoveredPoint =
    trendPoints.find((p) => p.rec.id === hoveredTrendId) ||
    trendPoints[trendPoints.length - 1];

  return (
    <div className="space-y-8">
      {/* Header & Filter Bar */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E4E4E7] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium tracking-wide text-[#52525B]">
            My Progress · Reflective Overview
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#18181B] tracking-tight text-balance">
            How your ear for humor is growing
          </h1>
          <p className="text-base text-[#52525B] max-w-2xl leading-relaxed">
            Every round you log updates these patterns automatically—spot what
            clicks naturally and which cues help most.
          </p>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D4D4D8] bg-white text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        )}
      </section>

      {/* Filter Controls Bar */}
      <section
        aria-label="Dashboard filters"
        className="bg-white rounded-2xl border border-[#E4E4E7] p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#52525B] mr-1">
            Date range:
          </span>
          {(
            [
              { id: 'all', label: 'All Time' },
              { id: '30d', label: 'Last 30 Days' },
              { id: '14d', label: 'Last 14 Days' },
              { id: '7d', label: 'Last 7 Days' },
              { id: 'custom', label: 'Custom' },
            ] as { id: DatePreset; label: string }[]
          ).map((preset) => {
            const active = datePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setDatePreset(preset.id)}
                aria-pressed={active}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap min-h-[36px] ${
                  active
                    ? 'bg-[#1F6E43] text-white'
                    : 'bg-[#FAFAFA] text-[#52525B] border border-[#E4E4E7] hover:text-[#18181B]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}

          {datePreset === 'custom' && (
            <div className="flex flex-wrap items-center gap-2 ml-1">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                aria-label="Filter start date"
                className="rounded-lg border border-[#D4D4D8] bg-[#FAFAFA] px-2.5 py-1.5 text-xs text-[#18181B] tabular-nums"
              />
              <span className="text-xs text-[#71717A]">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                aria-label="Filter end date"
                className="rounded-lg border border-[#D4D4D8] bg-[#FAFAFA] px-2.5 py-1.5 text-xs text-[#18181B] tabular-nums"
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <label
            htmlFor="dash-humor-filter"
            className="text-xs font-medium text-[#52525B] whitespace-nowrap"
          >
            Humor type:
          </label>
          <select
            id="dash-humor-filter"
            value={selectedHumorType}
            onChange={(e) =>
              setSelectedHumorType(e.target.value as HumorType | 'All')
            }
            className="rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3 py-2 text-xs font-medium text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#1F6E43]/25 min-h-[38px]"
          >
            <option value="All">All Humor Types</option>
            {HUMOR_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Empty States */}
      {records.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4D4D8] bg-white p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E9F5EE] text-[#1F6E43] flex items-center justify-center mx-auto">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-semibold text-[#18181B]">
            Your progress dashboard is waiting for your first round
          </h2>
          <p className="text-sm text-[#52525B] max-w-md mx-auto leading-relaxed">
            Log a gameplay encounter in the Gameplay Log and your confidence
            trends, humor type balance, and personal insights will appear here.
          </p>
          <button
            type="button"
            onClick={onNavigateGameplay}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1F6E43] hover:bg-[#185835] text-white text-sm font-medium px-5 py-2.5 transition-colors"
          >
            Log First Round
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-10 text-center space-y-3">
          <h2 className="text-lg font-semibold text-[#18181B]">
            No gameplay records match these filters
          </h2>
          <p className="text-sm text-[#52525B]">
            Try broadening the date range or switching back to all humor types.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4F4F5] border border-[#D4D4D8] px-4 py-2 text-xs font-medium text-[#18181B] hover:bg-[#E4E4E7]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          {/* 4 Summary KPI Cards */}
          <section
            aria-label="Summary metrics"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <div className="bg-white rounded-2xl border border-[#E4E4E7] p-5">
              <p className="text-xs font-medium text-[#52525B]">
                Total Humor Encounters
              </p>
              <p className="text-3xl font-semibold font-mono text-[#18181B] tabular-nums mt-2">
                {metrics.total}
              </p>
              <p className="text-xs text-[#71717A] mt-1.5 tabular-nums">
                Across {metrics.sessionsCount} game{' '}
                {metrics.sessionsCount === 1 ? 'session' : 'sessions'}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#E4E4E7] p-5">
              <p className="text-xs font-medium text-[#52525B]">
                Comprehension Accuracy
              </p>
              <p className="text-3xl font-semibold font-mono text-[#1F6E43] tabular-nums mt-2">
                {metrics.accuracyRate}%
              </p>
              <p className="text-xs text-[#71717A] mt-1.5 tabular-nums">
                {metrics.yesCount} yes · {metrics.partiallyCount} partial ·{' '}
                {metrics.noCount} no
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#E4E4E7] p-5">
              <p className="text-xs font-medium text-[#52525B]">
                Average Confidence
              </p>
              <p className="text-3xl font-semibold font-mono text-[#18181B] tabular-nums mt-2">
                {metrics.avgConfidence.toFixed(1)}
                <span className="text-base font-normal text-[#71717A]">
                  {' '}
                  / 5
                </span>
              </p>
              <p className="text-xs text-[#71717A] mt-1.5 tabular-nums">
                {metrics.confidenceDelta > 0
                  ? `+${metrics.confidenceDelta.toFixed(1)} in recent rounds`
                  : metrics.confidenceDelta < 0
                    ? `${metrics.confidenceDelta.toFixed(1)} in recent rounds`
                    : 'Steady across logged rounds'}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#E4E4E7] p-5">
              <p className="text-xs font-medium text-[#52525B]">
                Humor Types Explored
              </p>
              <p className="text-3xl font-semibold font-mono text-[#18181B] tabular-nums mt-2">
                {metrics.exploredTypesCount}
                <span className="text-base font-normal text-[#71717A]">
                  {' '}
                  / {HUMOR_TYPES.length}
                </span>
              </p>
              <p className="text-xs text-[#71717A] mt-1.5">
                {metrics.exploredTypesCount === HUMOR_TYPES.length
                  ? 'All 8 styles experienced'
                  : `${HUMOR_TYPES.length - metrics.exploredTypesCount} styles left to try`}
              </p>
            </div>
          </section>

          {/* Charts Row 1: Confidence Trends Over Time + Hint Usage */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Confidence Trend Chart */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E4E4E7] p-6 flex flex-col justify-between">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#18181B]">
                    Confidence Trends Over Time
                  </h2>
                  <p className="text-xs text-[#52525B] mt-0.5">
                    Hover or focus any round to inspect how it felt in the moment
                  </p>
                </div>
                {activeHoveredPoint && (
                  <div className="text-xs text-left sm:text-right bg-[#FAFAFA] border border-[#E4E4E7] rounded-xl px-3 py-2 shrink-0">
                    <div className="font-mono font-medium text-[#18181B] tabular-nums">
                      {formatDisplayDate(activeHoveredPoint.rec.date)} ·{' '}
                      {activeHoveredPoint.rec.confidence}/5
                    </div>
                    <div className="text-[#52525B]">
                      {activeHoveredPoint.rec.humorType} ·{' '}
                      {activeHoveredPoint.rec.comprehension}
                    </div>
                  </div>
                )}
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  className="w-full h-auto min-w-[460px]"
                  role="img"
                  aria-label="Confidence trends over time line chart"
                >
                  <defs>
                    <linearGradient
                      id="confidenceAreaGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#1F6E43" stopOpacity="0.18" />
                      <stop
                        offset="100%"
                        stopColor="#1F6E43"
                        stopOpacity="0.01"
                      />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Gridlines for 1-5 */}
                  {[1, 2, 3, 4, 5].map((level) => {
                    const y = padTop + ((5 - level) / 4) * innerH;
                    return (
                      <g key={level}>
                        <line
                          x1={padLeft}
                          y1={y}
                          x2={chartWidth - padRight}
                          y2={y}
                          stroke="#E4E4E7"
                          strokeDasharray={level === 1 ? undefined : '4 4'}
                        />
                        <text
                          x={padLeft - 10}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-[#71717A] text-[11px] font-mono"
                        >
                          {level}
                        </text>
                      </g>
                    );
                  })}

                  {/* Area under curve */}
                  {areaPath && (
                    <path d={areaPath} fill="url(#confidenceAreaGrad)" />
                  )}

                  {/* Line */}
                  {linePath && (
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#1F6E43"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Data points */}
                  {trendPoints.map((pt) => {
                    const isFocused = activeHoveredPoint?.rec.id === pt.rec.id;
                    return (
                      <g key={pt.rec.id}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isFocused ? 7 : 4.5}
                          fill={isFocused ? '#18181B' : '#FFFFFF'}
                          stroke="#1F6E43"
                          strokeWidth={isFocused ? 2.5 : 2.2}
                          className="cursor-pointer transition-all"
                          tabIndex={0}
                          role="button"
                          aria-label={`${formatDisplayDate(pt.rec.date)}: ${pt.rec.humorType}, confidence ${pt.rec.confidence} out of 5`}
                          onMouseEnter={() => setHoveredTrendId(pt.rec.id)}
                          onFocus={() => setHoveredTrendId(pt.rec.id)}
                        />
                        {(pt.idx === 0 ||
                          pt.idx === trendPoints.length - 1 ||
                          (trendPoints.length > 5 &&
                            pt.idx === Math.floor(trendPoints.length / 2))) && (
                          <text
                            x={pt.x}
                            y={chartHeight - 8}
                            textAnchor="middle"
                            className="fill-[#71717A] text-[10px] font-mono"
                          >
                            {pt.rec.date.slice(5)}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Hint Usage Distribution */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E4E4E7] p-6 flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-semibold text-[#18181B]">
                  Hint Usage Distribution
                </h2>
                <p className="text-xs text-[#52525B] mt-0.5">
                  Which clues unlocked jokes across {metrics.total} logged rounds
                </p>

                <div className="mt-5 space-y-3.5">
                  {hintDistribution.map((item) => {
                    const isNone = item.hint === 'None';
                    return (
                      <div key={item.hint} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#18181B]">
                            {isNone ? 'No Hints Needed' : item.hint}
                          </span>
                          <span className="font-mono text-[#52525B] tabular-nums">
                            {item.count} ({item.pctOfRecords}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-[#F4F4F5] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${item.pctOfRecords}%`,
                              backgroundColor: isNone ? '#1F6E43' : '#52525B',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Comprehension Proportion Summary */}
              <div className="mt-6 pt-5 border-t border-[#F4F4F5]">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-medium text-[#18181B]">
                    Comprehension Split
                  </span>
                  <span className="text-[#71717A] tabular-nums">
                    {metrics.total} rounds
                  </span>
                </div>
                <div className="h-3 w-full rounded-full overflow-hidden flex bg-[#F4F4F5]">
                  {metrics.yesCount > 0 && (
                    <div
                      style={{
                        width: `${(metrics.yesCount / metrics.total) * 100}%`,
                      }}
                      className="bg-[#1F6E43] h-full"
                      title={`Yes: ${metrics.yesCount}`}
                    />
                  )}
                  {metrics.partiallyCount > 0 && (
                    <div
                      style={{
                        width: `${
                          (metrics.partiallyCount / metrics.total) * 100
                        }%`,
                      }}
                      className="bg-[#71717A] h-full"
                      title={`Partially: ${metrics.partiallyCount}`}
                    />
                  )}
                  {metrics.noCount > 0 && (
                    <div
                      style={{
                        width: `${(metrics.noCount / metrics.total) * 100}%`,
                      }}
                      className="bg-[#18181B] h-full"
                      title={`No: ${metrics.noCount}`}
                    />
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2.5 text-xs text-[#52525B] tabular-nums">
                  <span>
                    <strong className="font-semibold text-[#1F6E43]">
                      Yes:
                    </strong>{' '}
                    {metrics.yesCount}
                  </span>
                  <span>
                    <strong className="font-semibold text-[#52525B]">
                      Partially:
                    </strong>{' '}
                    {metrics.partiallyCount}
                  </span>
                  <span>
                    <strong className="font-semibold text-[#18181B]">
                      No:
                    </strong>{' '}
                    {metrics.noCount}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Charts Row 2: Distribution of Humor Types + Supportive Learning Insights */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Distribution of Humor Types */}
            <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E4E4E7] p-6">
              <div className="flex items-start justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-lg font-semibold text-[#18181B]">
                    Distribution of Humor Types
                  </h2>
                  <p className="text-xs text-[#52525B] mt-0.5">
                    Click any category to filter the dashboard
                  </p>
                </div>
                {selectedHumorType !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setSelectedHumorType('All')}
                    className="text-xs font-medium text-[#1F6E43] hover:underline whitespace-nowrap"
                  >
                    Show all types
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {typeDistribution.map((item) => {
                  const tint = getHumorTypeTint(item.type);
                  const maxCount = Math.max(
                    1,
                    ...typeDistribution.map((d) => d.count)
                  );
                  const widthPct =
                    item.count > 0
                      ? Math.max(8, (item.count / maxCount) * 100)
                      : 0;
                  const isSelected = selectedHumorType === item.type;

                  return (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() =>
                        setSelectedHumorType(isSelected ? 'All' : item.type)
                      }
                      className={`w-full text-left rounded-xl p-2.5 border transition-colors ${
                        isSelected
                          ? 'bg-[#FAFAFA] border-[#1F6E43]'
                          : 'border-transparent hover:bg-[#FAFAFA]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-[#18181B]">
                          {item.type}
                        </span>
                        <span className="font-mono text-[#52525B] tabular-nums">
                          {item.count}{' '}
                          {item.count === 1 ? 'round' : 'rounds'}
                          {item.count > 0
                            ? ` · avg ${item.avgConfidence.toFixed(1)}/5`
                            : ''}
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#F4F4F5] overflow-hidden">
                        {item.count > 0 && (
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${widthPct}%`,
                              backgroundColor: tint.bar,
                            }}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Supportive Learning Insights */}
            <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E4E4E7] p-6 space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-[#18181B]">
                  Supportive Learning Insights
                </h2>
                <p className="text-xs text-[#52525B] mt-0.5">
                  Warm observations from your gameplay—focused on comfort and
                  curiosity, never scores
                </p>
              </div>

              <div className="space-y-4">
                {supportiveInsights.map((insight) => {
                  const styleMap = {
                    green: {
                      bg: 'bg-[#E9F5EE]/75',
                      border: 'border-[#C2E2CE]',
                      iconColor: 'text-[#1F6E43]',
                      Icon: HeartHandshake,
                    },
                    neutral: {
                      bg: 'bg-[#F4F4F5]',
                      border: 'border-[#E4E4E7]',
                      iconColor: 'text-[#18181B]',
                      Icon: Lightbulb,
                    },
                    charcoal: {
                      bg: 'bg-[#FAFAFA]',
                      border: 'border-[#D4D4D8]',
                      iconColor: 'text-[#3F3F46]',
                      Icon: Compass,
                    },
                  }[insight.tone];

                  const IconComponent = styleMap.Icon;

                  return (
                    <div
                      key={insight.id}
                      className={`rounded-2xl border ${styleMap.border} ${styleMap.bg} p-4 sm:p-5 space-y-1.5`}
                    >
                      <div className="flex items-center gap-2">
                        <IconComponent
                          className={`w-4 h-4 shrink-0 ${styleMap.iconColor}`}
                        />
                        <h3 className="text-sm font-semibold text-[#18181B]">
                          {insight.title}
                        </h3>
                      </div>
                      <p className="text-sm text-[#3F3F46] leading-relaxed">
                        {insight.body}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
