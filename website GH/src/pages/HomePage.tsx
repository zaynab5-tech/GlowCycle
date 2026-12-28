import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  Moon,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
  Smile,
  Sparkles,
} from 'lucide-react';
import { FlowerIllustration } from '../components/FlowerIllustration';
import { PublicHeader } from '../components/PublicHeader';
import { PILLAR_META, STAGE_META, computeStage } from '../data/demoSeed';
import type { PillarKey } from '../data/types';
import './HomePage.css';

const PILLARS: Array<{
  key: PillarKey;
  icon: typeof Sparkles;
  summary: string;
  formula: string;
  badgeClass: string;
}> = [
  {
    key: 'skincare',
    icon: Sparkles,
    summary: 'Simple AM & PM checklists that stay visible so tired mornings feel effortless.',
    formula: 'Blush Peony · AM & PM step ratio',
    badgeClass: 'gc-badge--blush',
  },
  {
    key: 'water',
    icon: Droplets,
    summary: 'One-tap glass and 500 ml logging with instant undo for accidental taps.',
    formula: 'Dew Mist Lily · Glasses vs. daily goal',
    badgeClass: 'gc-badge--water',
  },
  {
    key: 'sleep',
    icon: Moon,
    summary: 'Bedtime & wake tracking with automatic midnight rollover and clear validation.',
    formula: 'Lavender Sprig · Hours & quality',
    badgeClass: 'gc-badge--lavender',
  },
  {
    key: 'mood',
    icon: Smile,
    summary: 'Two-tap botanical mood check-in with optional context tags like Exams or Rest.',
    formula: 'Chamomile Daisy · 1 gentle check-in',
    badgeClass: 'gc-badge--sage',
  },
];

export function HomePage() {
  const [previewPts, setPreviewPts] = useState(52);
  const [previewResting, setPreviewResting] = useState(false);

  const previewStage = computeStage(previewPts);
  const stageInfo = STAGE_META[previewStage];

  const handleDemoWater = () => {
    setPreviewResting(false);
    setPreviewPts((pts) => (pts >= 100 ? 100 : Math.min(100, pts + 18)));
  };

  return (
    <div className="gc-home">
      <PublicHeader />

      <main id="main-content">
        {/* Hero Section */}
        <section className="gc-hero">
          <div className="gc-container gc-hero__grid">
            <div className="gc-hero__copy gc-fade-up">
              <span className="gc-badge gc-badge--lavender">
                <Moon size={14} aria-hidden="true" />
                Calm self-care for university life
              </span>

              <h1 className="gc-display-lg">
                Gentle daily routines that <span className="gc-hero__accent">pause</span> instead of guilt-trip.
              </h1>

              <p className="gc-hero__lead">
                GlowCycle helps busy students keep track of skincare, water, sleep, and mood inside a calm windowsill garden. Skip a day during exams and your flowers rest softly — they never wilt.
              </p>

              <div className="gc-hero__actions">
                <Link to="/signup" className="gc-btn gc-btn--filled">
                  Start My Garden
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link to="/login" className="gc-btn gc-btn--outlined">
                  Log in / Try Demo
                </Link>
              </div>

              <div className="gc-hero__notes">
                <span>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Light theme, WCAG AA verified
                </span>
                <span>
                  <ShieldCheck size={16} aria-hidden="true" />
                  Local demo data only — no server
                </span>
              </div>
            </div>

            {/* Interactive Mini Garden Preview */}
            <div className="gc-card--hero gc-preview-card gc-fade-up" aria-label="Interactive garden preview">
              <div className="gc-preview-card__head">
                <div>
                  <div className="gc-caption">Interactive preview</div>
                  <h2 className="gc-headline-sm">Try your windowsill pot</h2>
                </div>
                <span
                  className={`gc-badge ${previewResting ? 'gc-badge--lavender' : 'gc-badge--sage'}`}
                >
                  {previewResting ? 'Resting safely' : stageInfo.label}
                </span>
              </div>

              <div className="gc-preview-card__stage">
                <FlowerIllustration
                  pillar="skincare"
                  stage={previewStage}
                  isResting={previewResting}
                  size={156}
                />
                <div className="gc-preview-card__meta">
                  <div className="gc-preview-card__species">Blush Peony · Skincare</div>
                  <p className="gc-preview-card__copy">
                    {previewResting
                      ? 'Paused quietly with its exact stage preserved. Tap below to wake it back up.'
                      : stageInfo.copy}
                  </p>
                </div>
              </div>

              <div className="gc-preview-card__progress">
                <div className="gc-preview-card__row">
                  <span>Growth progress</span>
                  <strong className="gc-tabular">
                    {previewPts} / 100 pts ({stageInfo.label})
                  </strong>
                </div>
                <div
                  className="gc-progress-track"
                  role="progressbar"
                  aria-valuenow={previewPts}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Preview peony growth progress"
                >
                  <div
                    className="gc-progress-fill"
                    style={{
                      width: `${previewPts}%`,
                      backgroundColor: previewResting ? 'var(--gc-secondary)' : 'var(--gc-primary)',
                    }}
                  />
                </div>
              </div>

              <div className="gc-preview-card__controls">
                <button
                  type="button"
                  className="gc-btn gc-btn--tonal gc-btn--compact"
                  onClick={handleDemoWater}
                >
                  <PlayCircle size={17} aria-hidden="true" />
                  {previewResting ? 'Wake & log step' : 'Log demo step'}
                </button>
                <button
                  type="button"
                  className="gc-btn gc-btn--secondary-tonal gc-btn--compact"
                  aria-pressed={previewResting}
                  onClick={() => setPreviewResting((r) => !r)}
                >
                  <PauseCircle size={17} aria-hidden="true" />
                  {previewResting ? 'Resume view' : 'Pause (3 missed days)'}
                </button>
              </div>

              {previewPts === 100 && (
                <button
                  type="button"
                  className="gc-btn gc-btn--text gc-btn--compact gc-preview-card__reset"
                  onClick={() => {
                    setPreviewPts(24);
                    setPreviewResting(false);
                  }}
                >
                  Reset preview back to Sprout
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Four Pillars */}
        <section id="pillars" className="gc-section">
          <div className="gc-container">
            <div className="gc-section__head">
              <span className="gc-badge gc-badge--blush">Four Core Pillars</span>
              <h2 className="gc-display-sm">One calm space for everyday care</h2>
              <p className="gc-body-muted">
                Every pillar pairs its own color, unique flower silhouette, icon, and text label — never color alone.
              </p>
            </div>

            <div className="gc-pillars-grid">
              {PILLARS.map(({ key, icon: Icon, summary, formula, badgeClass }) => {
                const meta = PILLAR_META[key];
                return (
                  <article key={key} className="gc-card gc-pillar-card">
                    <div className="gc-pillar-card__top">
                      <span className={`gc-badge ${badgeClass}`}>
                        <Icon size={14} aria-hidden="true" />
                        {meta.name}
                      </span>
                      <FlowerIllustration pillar={key} stage={4} size={84} />
                    </div>
                    <h3 className="gc-headline-sm">{meta.species}</h3>
                    <p className="gc-pillar-card__summary">{summary}</p>
                    <p className="gc-caption">{formula}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Non-punitive Rule Spotlight */}
        <section id="resting" className="gc-section gc-section--tint">
          <div className="gc-container gc-resting-grid">
            <div className="gc-resting-visual">
              <div className="gc-card gc-resting-pot">
                <FlowerIllustration pillar="sleep" stage={3} isResting size={132} />
                <div className="gc-resting-pot__label">
                  <span className="gc-badge gc-badge--lavender">Resting · Stage preserved</span>
                  <span className="gc-caption gc-tabular">86 / 100 pts — zero points lost</span>
                </div>
              </div>
            </div>

            <div className="gc-resting-copy">
              <span className="gc-badge gc-badge--lavender">Signature Rule</span>
              <h2 className="gc-display-sm">Missed days pause growth. Flowers never wilt.</h2>
              <p className="gc-body-muted">
                Deadlines, late-night labs, and exam weeks happen. Instead of broken streaks or red warning badges, GlowCycle keeps every plant healthy at its exact saved stage until you check in again.
              </p>
              <ul className="gc-resting-list">
                <li>No red failure alerts or guilt-driven streak counters.</li>
                <li>Instant Undo toasts protect against accidental taps.</li>
                <li>Clear inline feedback tells you when your progress is saved locally.</li>
              </ul>
              <div>
                <Link to="/dashboard" className="gc-btn gc-btn--filled">
                  Explore Demo Dashboard
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="gc-footer">
        <div className="gc-container gc-footer__inner">
          <div>
            <strong style={{ fontFamily: 'var(--gc-font-display)', fontSize: '1.05rem' }}>
              GlowCycle
            </strong>
            <p className="gc-caption" style={{ margin: '4px 0 0' }}>
              University HCI project · self-care planner.
            </p>
          </div>
          <div className="gc-footer__links">
            <Link to="/login">Log in</Link>
            <Link to="/signup">Sign up</Link>
            <Link to="/dashboard">Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
