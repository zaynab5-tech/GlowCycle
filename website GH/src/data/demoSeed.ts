import type { GlowCycleState, GrowthStage, MoodLevel, PillarKey } from './types';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDateKeyOffset(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function computeStage(points: number): GrowthStage {
  if (points >= 100) return 4;
  if (points >= 70) return 3;
  if (points >= 40) return 2;
  if (points >= 20) return 1;
  return 0;
}

export const STAGE_META: Record<GrowthStage, { label: string; copy: string; range: string }> = {
  0: { label: 'Seed', copy: 'Planted and waiting gently.', range: '0–19 pts' },
  1: { label: 'Sprout', copy: 'First little leaves are out.', range: '20–39 pts' },
  2: { label: 'Bud', copy: 'Building up to something lovely.', range: '40–69 pts' },
  3: { label: 'Bloom', copy: 'Almost in full bloom!', range: '70–99 pts' },
  4: { label: 'Full Bloom', copy: 'Fully bloomed and thriving.', range: '100+ pts' },
};

export const PILLAR_META: Record<
  PillarKey,
  { name: string; species: string; accent: string; container: string; onContainer: string }
> = {
  skincare: {
    name: 'Skincare',
    species: 'Blush Peony',
    accent: 'var(--gc-primary)',
    container: 'var(--gc-primary-container)',
    onContainer: 'var(--gc-on-primary-container)',
  },
  water: {
    name: 'Water',
    species: 'Dew Mist Lily',
    accent: 'var(--gc-water)',
    container: 'var(--gc-water-container)',
    onContainer: 'var(--gc-on-water-container)',
  },
  sleep: {
    name: 'Sleep',
    species: 'Lavender Sprig',
    accent: 'var(--gc-secondary)',
    container: 'var(--gc-secondary-container)',
    onContainer: 'var(--gc-on-secondary-container)',
  },
  mood: {
    name: 'Mood',
    species: 'Chamomile Daisy',
    accent: 'var(--gc-tertiary)',
    container: 'var(--gc-tertiary-container)',
    onContainer: 'var(--gc-on-tertiary-container)',
  },
};

export const MOOD_OPTIONS: Array<{ level: MoodLevel; label: string; hint: string }> = [
  { level: 5, label: 'Sunny', hint: 'Energised & bright' },
  { level: 4, label: 'Calm', hint: 'Steady & peaceful' },
  { level: 3, label: 'Okay', hint: 'Getting through' },
  { level: 2, label: 'Tired', hint: 'Low battery today' },
  { level: 1, label: 'Overwhelmed', hint: 'Need extra gentleness' },
];

export const MOOD_TAGS = ['Lectures', 'Exams', 'Friends', 'Rest', 'Period', 'Caffeine'] as const;

export const DEMO_STUDENT_EMAIL = 'maya@uni.demo';
export const DEMO_STUDENT_PASSWORD = 'Password1';

export function formatTimeDisplay(isoOrTime: string): string {
  if (!isoOrTime) return '';
  if (/^\d{2}:\d{2}$/.test(isoOrTime)) {
    const [hStr, mStr] = isoOrTime.split(':');
    const h = Number(hStr);
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${mStr} ${period}`;
  }
  const d = new Date(isoOrTime);
  if (Number.isNaN(d.getTime())) return isoOrTime;
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function calculateSleepMinutes(bedtime: string, wakeTime: string): number {
  const [bh, bm] = bedtime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  if ([bh, bm, wh, wm].some((n) => Number.isNaN(n))) return 0;
  const bedMins = bh * 60 + bm;
  let wakeMins = wh * 60 + wm;
  // Automatic midnight rollover so 23:30 → 07:00 = 7h 30m
  if (wakeMins <= bedMins) wakeMins += 24 * 60;
  return wakeMins - bedMins;
}

export function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function createSeedState(): GlowCycleState {
  const today = getTodayKey();
  const yesterday = getDateKeyOffset(1);
  const nowIso = new Date().toISOString();

  const makeTime = (hours: number, mins: number) => {
    const d = new Date();
    d.setHours(hours, mins, 0, 0);
    if (d.getTime() > Date.now()) d.setTime(Date.now());
    return d.toISOString();
  };

  return {
    schemaVersion: 1,
    auth: {
      isSignedIn: false,
      currentUser: null,
      accounts: [
        {
          name: 'Maya Patel',
          email: DEMO_STUDENT_EMAIL,
          password: DEMO_STUDENT_PASSWORD,
          createdAt: getDateKeyOffset(14),
        },
      ],
    },
    profile: {
      name: 'Maya',
      goals: {
        waterGlasses: 8,
        sleepHours: 7.5,
      },
    },
    skincareSteps: [
      { id: 'am-1', period: 'am', title: 'Gentle cleanser', order: 1 },
      { id: 'am-2', period: 'am', title: 'Hydrating moisturizer', order: 2 },
      { id: 'am-3', period: 'am', title: 'SPF 50 sunscreen', order: 3 },
      { id: 'pm-1', period: 'pm', title: 'Micellar water & cleanser', order: 1 },
      { id: 'pm-2', period: 'pm', title: 'Soothing serum', order: 2 },
      { id: 'pm-3', period: 'pm', title: 'Barrier night cream', order: 3 },
    ],
    dailyLogs: {
      [yesterday]: {
        date: yesterday,
        skincareCompletedIds: ['am-1', 'am-2', 'am-3', 'pm-1', 'pm-2'],
        waterLogs: [
          { id: 'y-w1', amountMl: 250, timestamp: makeTime(9, 10) },
          { id: 'y-w2', amountMl: 250, timestamp: makeTime(11, 30) },
          { id: 'y-w3', amountMl: 500, timestamp: makeTime(14, 15) },
          { id: 'y-w4', amountMl: 250, timestamp: makeTime(17, 45) },
        ],
        sleep: {
          bedtime: '23:30',
          wakeTime: '07:00',
          durationMins: 450,
          quality: 'restful',
          updatedAt: makeTime(7, 15),
        },
        mood: {
          level: 4,
          tags: ['Lectures', 'Rest'],
          note: 'Finished my HCI reading early and took a quiet walk.',
          updatedAt: makeTime(19, 20),
        },
      },
      [today]: {
        date: today,
        skincareCompletedIds: ['am-1', 'am-2'],
        waterLogs: [
          { id: 'w-1', amountMl: 250, timestamp: makeTime(8, 30) },
          { id: 'w-2', amountMl: 250, timestamp: makeTime(10, 45) },
          { id: 'w-3', amountMl: 250, timestamp: makeTime(12, 20) },
          { id: 'w-4', amountMl: 500, timestamp: makeTime(14, 5) },
        ],
        sleep: {
          bedtime: '23:45',
          wakeTime: '07:15',
          durationMins: 450,
          quality: 'restful',
          updatedAt: makeTime(7, 30),
        },
        mood: {
          level: 4,
          tags: ['Lectures', 'Caffeine'],
          note: 'Feeling steady this morning after a full night of sleep.',
          updatedAt: makeTime(9, 15),
        },
      },
    },
    garden: {
      plants: {
        skincare: {
          points: 72,
          stage: 3,
          lastLoggedDate: today,
          isResting: false,
          totalBloomsCompleted: 1,
        },
        water: {
          points: 54,
          stage: 2,
          lastLoggedDate: today,
          isResting: false,
          totalBloomsCompleted: 0,
        },
        sleep: {
          points: 86,
          stage: 3,
          lastLoggedDate: today,
          isResting: false,
          totalBloomsCompleted: 1,
        },
        mood: {
          points: 34,
          stage: 1,
          lastLoggedDate: today,
          isResting: false,
          totalBloomsCompleted: 0,
        },
      },
    },
    lastSavedAt: nowIso,
  };
}
