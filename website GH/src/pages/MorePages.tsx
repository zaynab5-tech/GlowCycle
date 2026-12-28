import { useState, type ReactNode, type FormEvent } from 'react';
import { AppShell } from '../components/AppShell';
import { FlowerIllustration } from '../components/FlowerIllustration';
import { useGlowCycle } from '../context/GlowCycleContext';
import { STAGE_META, createSeedState, getDateKeyOffset, formatDuration } from '../data/demoSeed';
import type { MoodLevel, PillarKey, SleepQuality, DailyLog } from '../data/types';

const MOODS = ['Sunny', 'Calm', 'Okay', 'Tired', 'Overwhelmed'];
const PILLARS: PillarKey[] = ['skincare', 'water', 'sleep', 'mood'];
const row = { display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' } as const;

function Page({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <AppShell>
      <h1 className="gc-display-sm">{title}</h1>
      <p className="gc-body-muted">{intro}</p>
      <div style={{ display: 'grid', gap: 16 }}>{children}</div>
    </AppShell>
  );
}
const Card = ({ children }: { children: ReactNode }) => <section className="gc-card">{children}</section>;

function Week({ show }: { show: (log?: DailyLog) => string }) {
  const { state } = useGlowCycle();
  return (
    <Card>
      <h2>Last 7 days</h2>
      {[0, 1, 2, 3, 4, 5, 6].map((n) => {
        const key = getDateKeyOffset(n);
        return <p key={key} style={row}><strong>{key}</strong><span>{show(state.dailyLogs[key])}</span></p>;
      })}
    </Card>
  );
}

export function GardenPage() {
  const { state } = useGlowCycle();
  return (
    <Page title="Your garden" intro="Each habit grows its own flower. Missed a day? Your flowers wait for you.">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
        {PILLARS.map((p) => {
          const plant = state.garden.plants[p];
          return (
            <Card key={p}>
              <FlowerIllustration pillar={p} stage={plant.stage} isResting={plant.isResting} size={120} />
              <h2 style={{ textTransform: 'capitalize' }}>{p}</h2>
              <p>{STAGE_META[plant.stage].label}, {plant.points} points{plant.isResting ? ' (resting)' : ''}</p>
            </Card>
          );
        })}
      </div>
    </Page>
  );
}

export function SkincarePage() {
  const { state, todayLog, toggleSkincareStep, updateState, pushToast } = useGlowCycle();
  const [title, setTitle] = useState('');
  const [period, setPeriod] = useState<'am' | 'pm'>('am');
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const steps = state.skincareSteps;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const name = title.trim();
    if (!name) return setError('Enter a step or product name.');
    updateState((s) => ({
      ...s,
      skincareSteps: editing
        ? s.skincareSteps.map((x) => (x.id === editing ? { ...x, title: name, period } : x))
        : [...s.skincareSteps, { id: `s-${Date.now()}`, title: name, period, order: s.skincareSteps.length + 1 }],
    }));
    pushToast(editing ? 'Step updated.' : 'Step added.');
    setTitle(''); setEditing(null); setError('');
  };
  const remove = (id: string) => {
    if (!window.confirm('Delete this step?')) return;
    const old = steps;
    updateState((s) => ({ ...s, skincareSteps: s.skincareSteps.filter((x) => x.id !== id) }));
    pushToast('Step deleted.', 'Undo', () => updateState((s) => ({ ...s, skincareSteps: old })));
  };
  return (
    <Page title="Skincare" intro="Tick each step after you do it. You can add your own steps.">
      <Card>
        <form onSubmit={submit} className="gc-field" noValidate>
          <label htmlFor="step">Step or product</label>
          <input id="step" className="gc-input" value={title} onChange={(e) => setTitle(e.target.value)} />
          <label htmlFor="period">When</label>
          <select id="period" className="gc-input" value={period} onChange={(e) => setPeriod(e.target.value as 'am' | 'pm')}>
            <option value="am">Morning</option><option value="pm">Night</option>
          </select>
          {error && <p className="gc-field-error" role="alert">{error}</p>}
          <button className="gc-btn gc-btn--filled">{editing ? 'Save changes' : 'Add step'}</button>
        </form>
      </Card>
      <Card>
        {steps.length === 0 && <p>No steps yet. Add your first one above.</p>}
        {steps.map((x) => (
          <div key={x.id} style={{ ...row, padding: '8px 0' }}>
            <label style={{ minHeight: 48, display: 'flex', gap: 12, alignItems: 'center' }}>
              <input type="checkbox" checked={todayLog.skincareCompletedIds.includes(x.id)} onChange={() => toggleSkincareStep(x.id)} />
              {x.title} ({x.period === 'am' ? 'Morning' : 'Night'})
            </label>
            <span>
              <button className="gc-btn gc-btn--text" onClick={() => { setEditing(x.id); setTitle(x.title); setPeriod(x.period); }}>Edit</button>
              <button className="gc-btn gc-btn--text" onClick={() => remove(x.id)}>Delete</button>
            </span>
          </div>
        ))}
      </Card>
    </Page>
  );
}

const ml = (log?: DailyLog) => log?.waterLogs.reduce((n, w) => n + w.amountMl, 0) ?? 0;

export function WaterPage() {
  const { state, todayLog, addWater, removeLastWater, updateState, pushToast } = useGlowCycle();
  const goal = state.profile.goals.waterGlasses;
  return (
    <Page title="Water" intro={`Tap the button each time you drink a glass. Your goal is ${goal} a day.`}>
      <Card>
        <h2>{ml(todayLog) / 250} of {goal} glasses</h2>
        <progress max={goal} value={ml(todayLog) / 250} style={{ width: '100%' }} />
        <p style={row}>
          <button className="gc-btn gc-btn--water" onClick={() => addWater(250)}>I drank 1 glass</button>
          <button className="gc-btn gc-btn--outlined" onClick={() => addWater(500)}>I drank 1 bottle</button>
          <button className="gc-btn gc-btn--text" disabled={!todayLog.waterLogs.length} onClick={removeLastWater}>Undo last drink</button>
        </p>
        <label htmlFor="goal">Daily goal in glasses</label>
        <select id="goal" className="gc-input" value={goal} onChange={(e) => {
          const waterGlasses = Number(e.target.value);
          updateState((s) => ({ ...s, profile: { ...s.profile, goals: { ...s.profile.goals, waterGlasses } } }));
          pushToast('Goal saved.');
        }}>
          {[6, 7, 8, 9, 10, 12].map((n) => <option key={n}>{n}</option>)}
        </select>
      </Card>
      <Week show={(l) => `${ml(l) / 250} glasses`} />
    </Page>
  );
}

export function SleepPage() {
  const { todayLog, saveSleep } = useGlowCycle();
  const [bed, setBed] = useState(todayLog.sleep?.bedtime ?? '23:00');
  const [wake, setWake] = useState(todayLog.sleep?.wakeTime ?? '07:00');
  const [quality, setQuality] = useState<SleepQuality>(todayLog.sleep?.quality ?? 'restful');
  const [error, setError] = useState('');
  return (
    <Page title="Sleep" intro="Set your two times, pick how you slept, then save.">
      <Card>
        <form className="gc-field" onSubmit={(e) => { e.preventDefault(); setError(saveSleep(bed, wake, quality).error ?? ''); }}>
          <label htmlFor="bed">Bedtime</label>
          <input id="bed" type="time" required className="gc-input" value={bed} onChange={(e) => setBed(e.target.value)} />
          <label htmlFor="wake">Wake time</label>
          <input id="wake" type="time" required className="gc-input" value={wake} onChange={(e) => setWake(e.target.value)} />
          <label htmlFor="q">Quality</label>
          <select id="q" className="gc-input" value={quality} onChange={(e) => setQuality(e.target.value as SleepQuality)}>
            <option value="restful">Slept well</option><option value="light">Light sleep</option><option value="interrupted">Woke up often</option>
          </select>
          {error && <p className="gc-field-error" role="alert">{error}</p>}
          <button className="gc-btn gc-btn--filled">Save sleep</button>
        </form>
      </Card>
      <Week show={(l) => (l?.sleep ? `${formatDuration(l.sleep.durationMins)}, ${l.sleep.quality}` : 'No entry')} />
    </Page>
  );
}

export function MoodPage() {
  const { todayLog, saveMood } = useGlowCycle();
  const [level, setLevel] = useState<MoodLevel | null>(todayLog.mood?.level ?? null);
  const [note, setNote] = useState(todayLog.mood?.note ?? '');
  const [error, setError] = useState('');
  // Level numbering follows the dashboard picker.
  const label = (n: number) => MOODS[5 - n];
  return (
    <Page title="Mood" intro="Tap how you feel, then save.">
      <Card>
        <div style={row} role="group" aria-label="Mood">
          {([5, 4, 3, 2, 1] as MoodLevel[]).map((n) => (
            <button key={n} aria-pressed={level === n} className={`gc-btn ${level === n ? 'gc-btn--sage' : 'gc-btn--outlined'}`} onClick={() => { setLevel(n); setError(''); }}>{label(n)}</button>
          ))}
        </div>
        <label htmlFor="note">Note (optional)</label>
        <textarea id="note" className="gc-input" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} />
        {error && <p className="gc-field-error" role="alert">{error}</p>}
        <button className="gc-btn gc-btn--filled" onClick={() => (level ? saveMood(level, todayLog.mood?.tags ?? [], note) : setError('Choose a mood first.'))}>Save mood</button>
      </Card>
      <Week show={(l) => (l?.mood ? `${label(l.mood.level)} ${l.mood.note}` : 'No entry')} />
    </Page>
  );
}

export function HistoryPage() {
  return (
    <Page title="My week" intro="What you did in the last 7 days.">
      <Week show={(l) => `${l?.skincareCompletedIds.length ?? 0} skincare steps, ${ml(l) / 250} glasses, sleep ${l?.sleep ? formatDuration(l.sleep.durationMins) : 'none'}, mood ${l?.mood ? 'logged' : 'none'}`} />
    </Page>
  );
}

export function SettingsPage() {
  const { state, updateState, pushToast } = useGlowCycle();
  const [name, setName] = useState(state.auth.currentUser?.name ?? state.profile.name);
  const [error, setError] = useState('');
  return (
    <Page title="Settings" intro="Change your name or try the demo.">
      <Card>
        <form className="gc-field" onSubmit={(e) => {
          e.preventDefault();
          const n = name.trim();
          if (!n) return setError('Enter your name.');
          setError('');
          updateState((s) => ({ ...s, profile: { ...s.profile, name: n }, auth: { ...s.auth, currentUser: s.auth.currentUser && { ...s.auth.currentUser, name: n } } }));
          pushToast('Name saved.');
        }}>
          <label htmlFor="name">Name</label>
          <input id="name" className="gc-input" value={name} onChange={(e) => setName(e.target.value)} />
          {error && <p className="gc-field-error" role="alert">{error}</p>}
          <button className="gc-btn gc-btn--filled">Save name</button>
        </form>
      </Card>
      <Card>
        <p style={row}>
          <button className="gc-btn gc-btn--tonal" onClick={() => {
            updateState((s) => ({ ...s, garden: { plants: Object.fromEntries(PILLARS.map((p) => [p, { ...s.garden.plants[p], isResting: true }])) as typeof s.garden.plants } }));
            pushToast('Flowers are resting. No points lost.');
          }}>Demo: see what 3 missed days look like</button>
          <button className="gc-btn gc-btn--outlined" onClick={() => {
            if (!window.confirm('Reset all demo data?')) return;
            updateState(() => createSeedState());
            pushToast('Demo data reset.');
          }}>Reset demo data</button>
        </p>
      </Card>
    </Page>
  );
}
