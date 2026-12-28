import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Droplets,
  Info,
  Loader2,
  Minus,
  Moon,
  Plus,
  Smile,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { FlowerIllustration } from '../components/FlowerIllustration';
import { MoodFaceIcon } from '../components/MoodFaceIcon';
import { useGlowCycle } from '../context/GlowCycleContext';
import {
  MOOD_OPTIONS,
  MOOD_TAGS,
  PILLAR_META,
  STAGE_META,
  calculateSleepMinutes,
  formatDuration,
  formatTimeDisplay,
} from '../data/demoSeed';
import type { MoodLevel, PillarKey, SleepQuality } from '../data/types';
import './DashboardPage.css';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const SLEEP_QUALITIES: Array<{ value: SleepQuality; label: string }> = [
  { value: 'restful', label: 'Restful' },
  { value: 'light', label: 'Light' },
  { value: 'interrupted', label: 'Interrupted' },
];

const PILLAR_ICONS: Record<PillarKey, typeof Sparkles> = {
  skincare: Sparkles,
  water: Droplets,
  sleep: Moon,
  mood: Smile,
};

export function DashboardPage() {
  const {
    state,
    todayLog,
    saveStatus,
    toggleSkincareStep,
    addWater,
    removeLastWater,
    saveSleep,
    saveMood,
  } = useGlowCycle();

  const [routinePeriod, setRoutinePeriod] = useState<'am' | 'pm'>('am');
  const [showRestingInfo, setShowRestingInfo] = useState(false);

  // Sleep local form state (synced with stored todayLog.sleep)
  const [bedtime, setBedtime] = useState(todayLog.sleep?.bedtime ?? '23:30');
  const [wakeTime, setWakeTime] = useState(todayLog.sleep?.wakeTime ?? '07:00');
  const [sleepQuality, setSleepQuality] = useState<SleepQuality>(
    todayLog.sleep?.quality ?? 'restful',
  );
  const [sleepError, setSleepError] = useState<string | undefined>(undefined);
  const [sleepJustSaved, setSleepJustSaved] = useState(false);

  // Mood local form state
  const [selectedMood, setSelectedMood] = useState<MoodLevel | null>(
    todayLog.mood?.level ?? null,
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(todayLog.mood?.tags ?? []);
  const [moodNote, setMoodNote] = useState(todayLog.mood?.note ?? '');
  const [moodError, setMoodError] = useState<string | undefined>(undefined);
  const [moodJustSaved, setMoodJustSaved] = useState(false);

  useEffect(() => {
    if (todayLog.sleep) {
      setBedtime(todayLog.sleep.bedtime);
      setWakeTime(todayLog.sleep.wakeTime);
      setSleepQuality(todayLog.sleep.quality);
    }
  }, [todayLog.sleep?.updatedAt]);

  useEffect(() => {
    if (todayLog.mood) {
      setSelectedMood(todayLog.mood.level);
      setSelectedTags(todayLog.mood.tags);
      setMoodNote(todayLog.mood.note);
    }
  }, [todayLog.mood?.updatedAt]);

  // Derived Metrics
  const displayName = (state.auth.currentUser?.name || state.profile.name || 'Maya').split(/\s+/)[0];
  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const amSteps = state.skincareSteps.filter((s) => s.period === 'am');
  const pmSteps = state.skincareSteps.filter((s) => s.period === 'pm');
  const activeSteps = routinePeriod === 'am' ? amSteps : pmSteps;
  const amDoneCount = amSteps.filter((s) => todayLog.skincareCompletedIds.includes(s.id)).length;
  const pmDoneCount = pmSteps.filter((s) => todayLog.skincareCompletedIds.includes(s.id)).length;
  const totalSteps = amSteps.length + pmSteps.length;
  const totalStepsDone = amDoneCount + pmDoneCount;

  const waterGoalGlasses = state.profile.goals.waterGlasses;
  const waterGoalMl = waterGoalGlasses * 250;
  const waterTotalMl = todayLog.waterLogs.reduce((sum, entry) => sum + entry.amountMl, 0);
  const waterGlasses = Math.round((waterTotalMl / 250) * 10) / 10;
  const waterPct = Math.min(100, Math.round((waterTotalMl / waterGoalMl) * 100));
  const atSoftMaxWater = waterTotalMl >= 5000; // 20 glasses safety guardrail (H5)

  const previewSleepMins =
    bedtime && wakeTime && bedtime !== wakeTime ? calculateSleepMinutes(bedtime, wakeTime) : 0;

  const handleSleepSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = saveSleep(bedtime, wakeTime, sleepQuality);
    if (!res.ok) {
      setSleepError(res.error);
      setSleepJustSaved(false);
      return;
    }
    setSleepError(undefined);
    setSleepJustSaved(true);
    window.setTimeout(() => setSleepJustSaved(false), 2500);
  };

  const toggleMoodTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleMoodSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedMood) {
      setMoodError('Choose one of the 5 moods above before saving.');
      return;
    }
    setMoodError(undefined);
    saveMood(selectedMood, selectedTags, moodNote);
    setMoodJustSaved(true);
    window.setTimeout(() => setMoodJustSaved(false), 2500);
  };

  const savedMoodMeta = todayLog.mood
    ? MOOD_OPTIONS.find((m) => m.level === todayLog.mood?.level)
    : null;

  const pillarOrder: PillarKey[] = ['skincare', 'water', 'sleep', 'mood'];

  return (
    <AppShell>
      <div className="gc-dash">
        {/* One clear next step */}
        {(() => {
          const done = todayLog.skincareCompletedIds.length;
          const glasses = todayLog.waterLogs.reduce((n, x) => n + x.amountMl, 0) / 250;
          const next = !state.skincareSteps.length || done < state.skincareSteps.length ? 'Skincare'
            : glasses < state.profile.goals.waterGlasses ? 'Water' : !todayLog.sleep ? 'Sleep' : !todayLog.mood ? 'Mood' : null;
          return (
            <section className="gc-card" style={{ marginBottom: 16, background: 'var(--gc-primary-container)' }}>
              <h2 style={{ marginTop: 0 }}>{next ? `Do this next: ${next}` : 'All done for today 🎉'}</h2>
              {next && <Link className="gc-btn gc-btn--filled" to={`/${next.toLowerCase()}`}>Start {next}</Link>}
            </section>
          );
        })()}

        {/* Top Greeting & Visibility of System Status Pill (H1) */}
        <header className="gc-dash__header">
          <div>
            <p className="gc-dash__date">{todayLabel}</p>
            <h1 className="gc-display-sm">
              {getGreeting()}, {displayName}
            </h1>
            <p className="gc-caption" style={{ margin: '4px 0 0', fontSize: '0.9rem' }}>
              Do one habit at a time. Your progress is always safe.
            </p>
          </div>

          <div
            className={`gc-save-pill ${
              saveStatus === 'error'
                ? 'gc-save-pill--error'
                : saveStatus === 'saving'
                  ? 'gc-save-pill--saving'
                  : ''
            }`}
            role="status"
            aria-live="polite"
          >
            {saveStatus === 'saving' && (
              <>
                <Loader2 size={15} className="gc-spin" aria-hidden="true" />
                <span>Saving locally…</span>
              </>
            )}
            {saveStatus === 'saved' && (
              <>
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>Saved locally · {formatTimeDisplay(state.lastSavedAt)}</span>
              </>
            )}
            {saveStatus === 'error' && (
              <>
                <AlertCircle size={15} aria-hidden="true" />
                <span>Browser storage unavailable</span>
              </>
            )}
          </div>
        </header>

        {/* Garden Preview Hero Card */}
        <section className="gc-card--hero gc-garden-card" aria-labelledby="garden-preview-title">
          <div className="gc-garden-card__head">
            <div>
              <span className="gc-badge gc-badge--sage">Virtual Garden Preview</span>
              <h2 id="garden-preview-title" className="gc-headline-md" style={{ marginTop: 8 }}>
                Your Windowsill Garden
              </h2>
            </div>
            <button
              type="button"
              className="gc-btn gc-btn--text gc-btn--compact"
              aria-expanded={showRestingInfo}
              onClick={() => setShowRestingInfo((open) => !open)}
            >
              <Info size={16} aria-hidden="true" />
              How resting works
            </button>
          </div>

          {showRestingInfo && (
            <div className="gc-resting-tip" role="note">
              <Moon size={18} aria-hidden="true" style={{ color: 'var(--gc-secondary)', flexShrink: 0 }} />
              <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: 1.5 }}>
                <strong>Missed days pause growth — flowers never wilt.</strong> When you skip a day, each pot stays vibrant with its exact saved stage and a soft lavender <em>zz</em> badge. The upcoming <strong>Settings</strong> page will also include a clearly labelled <em>Demo: Simulate 3 Missed Days</em> control for presentations.
              </p>
            </div>
          )}

          <div className="gc-garden-grid">
            {pillarOrder.map((key) => {
              const plant = state.garden.plants[key];
              const meta = PILLAR_META[key];
              const stageInfo = STAGE_META[plant.stage];
              const Icon = PILLAR_ICONS[key];
              const barPct = Math.min(100, plant.points);

              return (
                <article key={key} className="gc-pot-card">
                  <div className="gc-pot-card__top">
                    <span
                      className="gc-pot-card__pillar"
                      style={{
                        backgroundColor: meta.container,
                        color: meta.onContainer,
                      }}
                    >
                      <Icon size={13} aria-hidden="true" />
                      {meta.name}
                    </span>
                    <span className="gc-caption gc-tabular">
                      {plant.isResting ? 'Resting' : stageInfo.label}
                    </span>
                  </div>

                  <div className="gc-pot-card__art">
                    <FlowerIllustration
                      pillar={key}
                      stage={plant.stage}
                      isResting={plant.isResting}
                      size={100}
                    />
                  </div>

                  <div className="gc-pot-card__species">{meta.species}</div>

                  <div className="gc-pot-card__progress">
                    <div className="gc-pot-card__pts gc-tabular">
                      <span>{plant.points} pts</span>
                      <span>{plant.points >= 100 ? 'Full!' : `${100 - plant.points} to bloom`}</span>
                    </div>
                    <div
                      className="gc-progress-track"
                      style={{ height: 8 }}
                      role="progressbar"
                      aria-valuenow={barPct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${meta.species} growth progress`}
                    >
                      <div
                        className="gc-progress-fill"
                        style={{
                          width: `${barPct}%`,
                          backgroundColor: meta.accent,
                        }}
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 2x2 Daily Tracking Grid */}
        <div className="gc-pillars-dash-grid">
          {/* 1. Today's Skincare Routine */}
          <section className="gc-card gc-module" aria-labelledby="skincare-title">
            <div className="gc-module__head">
              <div className="gc-module__title-group">
                <span className="gc-module__icon gc-module__icon--blush">
                  <Sparkles size={20} aria-hidden="true" />
                </span>
                <div>
                  <h2 id="skincare-title" className="gc-headline-sm">
                    Today’s Routine
                  </h2>
                  <p className="gc-caption gc-tabular" style={{ margin: 0 }}>
                    {totalStepsDone} / {totalSteps} steps completed today
                  </p>
                </div>
              </div>

              <div className="gc-segmented" role="tablist" aria-label="Routine period">
                <button
                  type="button"
                  role="tab"
                  aria-selected={routinePeriod === 'am'}
                  className={`gc-segmented__btn ${routinePeriod === 'am' ? 'gc-segmented__btn--active' : ''}`}
                  onClick={() => setRoutinePeriod('am')}
                >
                  AM ({amDoneCount}/{amSteps.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={routinePeriod === 'pm'}
                  className={`gc-segmented__btn ${routinePeriod === 'pm' ? 'gc-segmented__btn--active' : ''}`}
                  onClick={() => setRoutinePeriod('pm')}
                >
                  PM ({pmDoneCount}/{pmSteps.length})
                </button>
              </div>
            </div>

            <div className="gc-progress-track" aria-hidden="true">
              <div
                className="gc-progress-fill"
                style={{
                  width: `${totalSteps ? Math.round((totalStepsDone / totalSteps) * 100) : 0}%`,
                  backgroundColor: 'var(--gc-primary)',
                }}
              />
            </div>

            <ul className="gc-checklist">
              {activeSteps.map((step) => {
                const checked = todayLog.skincareCompletedIds.includes(step.id);
                return (
                  <li key={step.id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      className={`gc-check-row ${checked ? 'gc-check-row--done' : ''}`}
                      onClick={() => toggleSkincareStep(step.id)}
                    >
                      <span className={`gc-checkbox ${checked ? 'gc-checkbox--checked' : ''}`}>
                        {checked && <Check size={15} strokeWidth={2.6} aria-hidden="true" />}
                      </span>
                      <span className="gc-check-row__label">{step.title}</span>
                      <span className="gc-caption">
                        {checked ? 'Done' : '+6 pts'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* 2. Water Intake */}
          <section className="gc-card gc-module" aria-labelledby="water-title">
            <div className="gc-module__head">
              <div className="gc-module__title-group">
                <span className="gc-module__icon gc-module__icon--water">
                  <Droplets size={20} aria-hidden="true" />
                </span>
                <div>
                  <h2 id="water-title" className="gc-headline-sm">
                    Water Intake
                  </h2>
                  <p className="gc-caption gc-tabular" style={{ margin: 0 }}>
                    Goal: {waterGoalGlasses} glasses ({waterGoalMl.toLocaleString()} ml)
                  </p>
                </div>
              </div>
              <span className="gc-badge gc-badge--water gc-tabular">{waterPct}%</span>
            </div>

            <div className="gc-water-hero">
              <div>
                <div className="gc-water-big gc-tabular">
                  {waterGlasses} <span>/ {waterGoalGlasses} glasses</span>
                </div>
                <div className="gc-caption gc-tabular">
                  {waterTotalMl.toLocaleString()} ml logged today
                </div>
              </div>
            </div>

            <div
              className="gc-progress-track"
              style={{ height: 12 }}
              role="progressbar"
              aria-valuenow={waterPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Daily water intake progress"
            >
              <div
                className="gc-progress-fill"
                style={{
                  width: `${waterPct}%`,
                  backgroundColor: 'var(--gc-water)',
                }}
              />
            </div>

            <div className="gc-water-actions">
              <button
                type="button"
                className="gc-btn gc-btn--water gc-btn--compact"
                disabled={atSoftMaxWater}
                onClick={() => addWater(250)}
              >
                <Plus size={16} aria-hidden="true" />
                +1 glass (250 ml)
              </button>
              <button
                type="button"
                className="gc-btn gc-btn--outlined gc-btn--compact"
                disabled={atSoftMaxWater}
                onClick={() => addWater(500)}
              >
                <Plus size={16} aria-hidden="true" />
                +500 ml bottle
              </button>
              <button
                type="button"
                className="gc-btn gc-btn--text gc-btn--compact"
                disabled={todayLog.waterLogs.length === 0}
                onClick={removeLastWater}
                aria-label="Remove last water entry"
              >
                <Minus size={16} aria-hidden="true" />
                Undo last
              </button>
            </div>

            {atSoftMaxWater && (
              <div className="gc-gentle-note" role="note">
                <Info size={16} aria-hidden="true" />
                <span>You reached the 5,000 ml (20 glass) safety cap for today.</span>
              </div>
            )}

            <div className="gc-water-recent">
              <div className="gc-caption" style={{ fontWeight: 600 }}>
                Recent entries today
              </div>
              {todayLog.waterLogs.length === 0 ? (
                <p className="gc-caption" style={{ margin: '4px 0 0' }}>
                  No drinks logged yet — tap +1 glass whenever you take a sip.
                </p>
              ) : (
                <ul className="gc-chip-log">
                  {todayLog.waterLogs.slice(-4).reverse().map((entry) => (
                    <li key={entry.id} className="gc-badge gc-badge--water gc-tabular">
                      {entry.amountMl} ml · {formatTimeDisplay(entry.timestamp)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* 3. Sleep Log */}
          <section className="gc-card gc-module" aria-labelledby="sleep-title">
            <div className="gc-module__head">
              <div className="gc-module__title-group">
                <span className="gc-module__icon gc-module__icon--lavender">
                  <Moon size={20} aria-hidden="true" />
                </span>
                <div>
                  <h2 id="sleep-title" className="gc-headline-sm">
                    Sleep
                  </h2>
                  <p className="gc-caption gc-tabular" style={{ margin: 0 }}>
                    Target: {state.profile.goals.sleepHours}h per night
                  </p>
                </div>
              </div>
              {todayLog.sleep && (
                <span className="gc-badge gc-badge--lavender gc-tabular">
                  {formatDuration(todayLog.sleep.durationMins)} ·{' '}
                  {todayLog.sleep.quality[0].toUpperCase() + todayLog.sleep.quality.slice(1)}
                </span>
              )}
            </div>

            <form onSubmit={handleSleepSubmit} noValidate className="gc-sleep-form">
              <div className="gc-sleep-inputs">
                <div className="gc-field">
                  <label htmlFor="sleep-bedtime" className="gc-label">
                    Bedtime
                  </label>
                  <input
                    id="sleep-bedtime"
                    type="time"
                    value={bedtime}
                    onChange={(e) => {
                      setBedtime(e.target.value);
                      setSleepError(undefined);
                    }}
                    className={`gc-input gc-tabular ${sleepError ? 'gc-input--error' : ''}`}
                  />
                </div>
                <div className="gc-field">
                  <label htmlFor="sleep-wake" className="gc-label">
                    Wake time
                  </label>
                  <input
                    id="sleep-wake"
                    type="time"
                    value={wakeTime}
                    onChange={(e) => {
                      setWakeTime(e.target.value);
                      setSleepError(undefined);
                    }}
                    className={`gc-input gc-tabular ${sleepError ? 'gc-input--error' : ''}`}
                  />
                </div>
              </div>

              <div className="gc-sleep-preview gc-tabular">
                Calculated duration:{' '}
                <strong>
                  {previewSleepMins > 0 ? formatDuration(previewSleepMins) : 'Invalid range'}
                </strong>
                {bedtime >= wakeTime && previewSleepMins > 0 && (
                  <span className="gc-caption"> (overnight rollover applied)</span>
                )}
              </div>

              <div className="gc-quality-row" role="group" aria-label="Sleep quality">
                {SLEEP_QUALITIES.map((q) => (
                  <button
                    key={q.value}
                    type="button"
                    aria-pressed={sleepQuality === q.value}
                    className={`gc-pill-choice ${
                      sleepQuality === q.value ? 'gc-pill-choice--lavender' : ''
                    }`}
                    onClick={() => setSleepQuality(q.value)}
                  >
                    {q.label}
                  </button>
                ))}
              </div>

              {sleepError && (
                <div className="gc-field-error" role="alert">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{sleepError}</span>
                </div>
              )}

              <button type="submit" className="gc-btn gc-btn--secondary-tonal gc-btn--compact">
                {sleepJustSaved ? (
                  <>
                    <Check size={16} aria-hidden="true" />
                    Sleep updated
                  </>
                ) : todayLog.sleep ? (
                  'Update Sleep Log'
                ) : (
                  'Save Sleep Log'
                )}
              </button>
            </form>
          </section>

          {/* 4. Mood Check-in */}
          <section className="gc-card gc-module" aria-labelledby="mood-title">
            <div className="gc-module__head">
              <div className="gc-module__title-group">
                <span className="gc-module__icon gc-module__icon--sage">
                  <Smile size={20} aria-hidden="true" />
                </span>
                <div>
                  <h2 id="mood-title" className="gc-headline-sm">
                    Mood Check-in
                  </h2>
                  <p className="gc-caption" style={{ margin: 0 }}>
                    Optional short reflection — finish in 2 taps
                  </p>
                </div>
              </div>
              {savedMoodMeta && (
                <span className="gc-badge gc-badge--sage">{savedMoodMeta.label}</span>
              )}
            </div>

            <form onSubmit={handleMoodSubmit} noValidate className="gc-mood-form">
              <div className="gc-mood-grid" role="group" aria-label="Choose your mood">
                {MOOD_OPTIONS.map((option) => {
                  const active = selectedMood === option.level;
                  return (
                    <button
                      key={option.level}
                      type="button"
                      aria-pressed={active}
                      title={option.hint}
                      className={`gc-mood-tile ${active ? 'gc-mood-tile--active' : ''}`}
                      onClick={() => {
                        setSelectedMood(option.level);
                        setMoodError(undefined);
                      }}
                    >
                      <MoodFaceIcon level={option.level} size={32} />
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="gc-tag-row" role="group" aria-label="Optional context tags">
                {MOOD_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={active}
                      className={`gc-pill-choice ${active ? 'gc-pill-choice--sage' : ''}`}
                      onClick={() => toggleMoodTag(tag)}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              <div className="gc-field">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label htmlFor="mood-note" className="gc-label">
                    Quick note <span className="gc-caption">(optional)</span>
                  </label>
                  <span className="gc-caption gc-tabular">{moodNote.length} / 200</span>
                </div>
                <textarea
                  id="mood-note"
                  maxLength={200}
                  rows={2}
                  placeholder="How is your day feeling so far?"
                  value={moodNote}
                  onChange={(e) => setMoodNote(e.target.value)}
                  className="gc-input gc-textarea"
                />
              </div>

              {moodError && (
                <div className="gc-field-error" role="alert">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{moodError}</span>
                </div>
              )}

              <button type="submit" className="gc-btn gc-btn--sage gc-btn--compact">
                {moodJustSaved ? (
                  <>
                    <Check size={16} aria-hidden="true" />
                    Mood saved
                  </>
                ) : todayLog.mood ? (
                  'Update Mood Check-in'
                ) : (
                  'Save Mood Check-in'
                )}
              </button>
            </form>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
