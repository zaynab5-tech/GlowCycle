export type PillarKey = 'skincare' | 'water' | 'sleep' | 'mood';

export type GrowthStage = 0 | 1 | 2 | 3 | 4;

export type SleepQuality = 'restful' | 'light' | 'interrupted';

export type MoodLevel = 1 | 2 | 3 | 4 | 5;

export interface DemoAccount {
  name: string;
  email: string;
  /** Local demo password hash/value — demo only, never used for real security. */
  password: string;
  createdAt: string;
}

export interface SkincareStep {
  id: string;
  period: 'am' | 'pm';
  title: string;
  order: number;
}

export interface WaterLog {
  id: string;
  amountMl: number;
  timestamp: string;
}

export interface SleepLog {
  bedtime: string;
  wakeTime: string;
  durationMins: number;
  quality: SleepQuality;
  updatedAt: string;
}

export interface MoodLog {
  level: MoodLevel;
  tags: string[];
  note: string;
  updatedAt: string;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  skincareCompletedIds: string[];
  waterLogs: WaterLog[];
  sleep?: SleepLog;
  mood?: MoodLog;
}

export interface PlantState {
  points: number; // cumulative, never decrements
  stage: GrowthStage;
  lastLoggedDate: string | null;
  isResting: boolean;
  totalBloomsCompleted: number;
}

export interface GlowCycleState {
  schemaVersion: 1;
  auth: {
    isSignedIn: boolean;
    currentUser: { name: string; email: string } | null;
    accounts: DemoAccount[];
  };
  profile: {
    name: string;
    goals: {
      waterGlasses: number; // default 8 (2000ml)
      sleepHours: number;   // default 7.5
    };
  };
  skincareSteps: SkincareStep[];
  dailyLogs: Record<string, DailyLog>;
  garden: {
    plants: Record<PillarKey, PlantState>;
  };
  lastSavedAt: string;
}

export interface ToastItem {
  id: string;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}
