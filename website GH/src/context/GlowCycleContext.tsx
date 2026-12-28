import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  calculateSleepMinutes,
  computeStage,
  getTodayKey,
} from '../data/demoSeed';
import { loadState, saveState } from '../data/storage';
import type {
  DailyLog,
  GlowCycleState,
  MoodLevel,
  PillarKey,
  SleepQuality,
  ToastItem,
} from '../data/types';

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface GlowCycleContextValue {
  state: GlowCycleState;
  updateState: (fn: (prev: GlowCycleState) => GlowCycleState) => void;
  todayLog: DailyLog;
  saveStatus: 'saved' | 'saving' | 'error';
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (message: string, undoLabel?: string, onUndo?: () => void) => void;
  signUpDemo: (name: string, email: string, password: string) => AuthResult;
  logInDemo: (email: string, password: string) => AuthResult;
  continueAsDemoStudent: () => void;
  signOut: () => void;
  toggleSkincareStep: (stepId: string) => void;
  addWater: (amountMl: number) => void;
  removeLastWater: () => void;
  saveSleep: (bedtime: string, wakeTime: string, quality: SleepQuality) => { ok: boolean; error?: string };
  saveMood: (level: MoodLevel, tags: string[], note: string) => void;
}

const GlowCycleContext = createContext<GlowCycleContextValue | null>(null);

function emptyDailyLog(date: string): DailyLog {
  return {
    date,
    skincareCompletedIds: [],
    waterLogs: [],
  };
}

function adjustPlant(
  plant: GlowCycleState['garden']['plants'][PillarKey],
  deltaPoints: number,
  today: string,
) {
  // Never decrement below 0 and wake plant up gently on positive log
  const nextPoints = Math.max(0, plant.points + deltaPoints);
  const nextStage = computeStage(nextPoints);
  const completedNewBloom =
    deltaPoints > 0 && plant.stage < 4 && nextStage === 4
      ? plant.totalBloomsCompleted + 1
      : plant.totalBloomsCompleted;

  return {
    points: nextPoints,
    stage: nextStage,
    lastLoggedDate: deltaPoints > 0 ? today : plant.lastLoggedDate,
    isResting: deltaPoints > 0 ? false : plant.isResting,
    totalBloomsCompleted: completedNewBloom,
  };
}

export function GlowCycleProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GlowCycleState>(() => loadState());
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Record<string, number>>({});
  const stateRef = useRef(state);
  stateRef.current = state;

  const commitState = useCallback((updater: (prev: GlowCycleState) => GlowCycleState) => {
    setSaveStatus('saving');
    setState((prev) => {
      const next = {
        ...updater(prev),
        lastSavedAt: new Date().toISOString(),
      };
      const ok = saveState(next);
      setSaveStatus(ok ? 'saved' : 'error');
      return next;
    });
  }, []);

  const dismissToast = useCallback((id: string) => {
    if (timersRef.current[id]) {
      window.clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, undoLabel?: string, onUndo?: () => void) => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, undoLabel, onUndo }]);
      timersRef.current[id] = window.setTimeout(() => {
        dismissToast(id);
      }, 5000);
    },
    [dismissToast],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      Object.values(timers).forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  const today = getTodayKey();
  const todayLog = state.dailyLogs[today] ?? emptyDailyLog(today);

  const signUpDemo = useCallback(
    (name: string, email: string, password: string): AuthResult => {
      const normalized = email.trim().toLowerCase();
      const trimmedName = name.trim();
      const existing = stateRef.current.auth.accounts.find(
        (acc) => acc.email.toLowerCase() === normalized,
      );
      if (existing) {
        return {
          ok: false,
          error: 'This email already has a local demo account. Switch to Log in to continue.',
        };
      }
      commitState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          name: trimmedName.split(/\s+/)[0] || trimmedName,
        },
        auth: {
          isSignedIn: true,
          currentUser: { name: trimmedName, email: normalized },
          accounts: [
            ...prev.auth.accounts,
            {
              name: trimmedName,
              email: normalized,
              password,
              createdAt: new Date().toISOString(),
            },
          ],
        },
      }));
      pushToast(`Welcome, ${trimmedName.split(/\s+/)[0]}! Your demo garden is ready.`);
      return { ok: true };
    },
    [commitState, pushToast],
  );

  const logInDemo = useCallback(
    (email: string, password: string): AuthResult => {
      const normalized = email.trim().toLowerCase();
      const match = stateRef.current.auth.accounts.find(
        (acc) => acc.email.toLowerCase() === normalized,
      );
      if (!match) {
        return {
          ok: false,
          error:
            'No local demo account found for that email. Sign up above or tap "Continue with Demo Student (Maya)".',
        };
      }
      if (match.password !== password) {
        return {
          ok: false,
          error: 'That password does not match this local demo account. Please try again.',
        };
      }
      commitState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          name: match.name.split(/\s+/)[0] || match.name,
        },
        auth: {
          ...prev.auth,
          isSignedIn: true,
          currentUser: { name: match.name, email: match.email },
        },
      }));
      pushToast(`Welcome back, ${match.name.split(/\s+/)[0]}.`);
      return { ok: true };
    },
    [commitState, pushToast],
  );

  const continueAsDemoStudent = useCallback(() => {
    commitState((prev) => {
      const demo = prev.auth.accounts[0];
      return {
        ...prev,
        profile: { ...prev.profile, name: 'Maya' },
        auth: {
          ...prev.auth,
          isSignedIn: true,
          currentUser: { name: demo?.name ?? 'Maya Patel', email: demo?.email ?? 'maya@uni.demo' },
        },
      };
    });
    pushToast('Signed into Maya’s demo garden.');
  }, [commitState, pushToast]);

  const signOut = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      auth: {
        ...prev.auth,
        isSignedIn: false,
        currentUser: null,
      },
    }));
    pushToast('Signed out. Your garden progress stays saved in this browser.');
  }, [commitState, pushToast]);

  const toggleSkincareStep = useCallback(
    (stepId: string) => {
      const step = stateRef.current.skincareSteps.find((s) => s.id === stepId);
      const dayKey = getTodayKey();
      const current = stateRef.current.dailyLogs[dayKey] ?? emptyDailyLog(dayKey);
      const wasDone = current.skincareCompletedIds.includes(stepId);
      const delta = wasDone ? -6 : 6;

      commitState((prev) => {
        const log = prev.dailyLogs[dayKey] ?? emptyDailyLog(dayKey);
        const ids = wasDone
          ? log.skincareCompletedIds.filter((id) => id !== stepId)
          : [...log.skincareCompletedIds, stepId];
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [dayKey]: { ...log, skincareCompletedIds: ids },
          },
          garden: {
            plants: {
              ...prev.garden.plants,
              skincare: adjustPlant(prev.garden.plants.skincare, delta, dayKey),
            },
          },
        };
      });

      const title = step?.title ?? 'Skincare step';
      pushToast(
        wasDone ? `Unchecked "${title}".` : `Completed "${title}" (+6 peony pts).`,
        'Undo',
        () => {
          commitState((prev) => {
            const log = prev.dailyLogs[dayKey] ?? emptyDailyLog(dayKey);
            const restoredIds = wasDone
              ? Array.from(new Set([...log.skincareCompletedIds, stepId]))
              : log.skincareCompletedIds.filter((id) => id !== stepId);
            return {
              ...prev,
              dailyLogs: {
                ...prev.dailyLogs,
                [dayKey]: { ...log, skincareCompletedIds: restoredIds },
              },
              garden: {
                plants: {
                  ...prev.garden.plants,
                  skincare: adjustPlant(prev.garden.plants.skincare, -delta, dayKey),
                },
              },
            };
          });
        },
      );
    },
    [commitState, pushToast],
  );

  const addWater = useCallback(
    (amountMl: number) => {
      const dayKey = getTodayKey();
      const logId = `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const glasses = amountMl / 250;
      const points = Math.round(glasses * 5);

      commitState((prev) => {
        const log = prev.dailyLogs[dayKey] ?? emptyDailyLog(dayKey);
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [dayKey]: {
              ...log,
              waterLogs: [
                ...log.waterLogs,
                { id: logId, amountMl, timestamp: new Date().toISOString() },
              ],
            },
          },
          garden: {
            plants: {
              ...prev.garden.plants,
              water: adjustPlant(prev.garden.plants.water, points, dayKey),
            },
          },
        };
      });

      const label = amountMl === 250 ? '+1 glass (250 ml)' : `+${amountMl} ml`;
      pushToast(`Logged ${label} (+${points} lily pts).`, 'Undo', () => {
        commitState((prev) => {
          const log = prev.dailyLogs[dayKey] ?? emptyDailyLog(dayKey);
          return {
            ...prev,
            dailyLogs: {
              ...prev.dailyLogs,
              [dayKey]: {
                ...log,
                waterLogs: log.waterLogs.filter((entry) => entry.id !== logId),
              },
            },
            garden: {
              plants: {
                ...prev.garden.plants,
                water: adjustPlant(prev.garden.plants.water, -points, dayKey),
              },
            },
          };
        });
      });
    },
    [commitState, pushToast],
  );

  const removeLastWater = useCallback(() => {
    const dayKey = getTodayKey();
    const current = stateRef.current.dailyLogs[dayKey] ?? emptyDailyLog(dayKey);
    if (current.waterLogs.length === 0) return;
    const removed = current.waterLogs[current.waterLogs.length - 1];
    const points = Math.round((removed.amountMl / 250) * 5);

    commitState((prev) => {
      const log = prev.dailyLogs[dayKey] ?? emptyDailyLog(dayKey);
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [dayKey]: {
            ...log,
            waterLogs: log.waterLogs.filter((entry) => entry.id !== removed.id),
          },
        },
        garden: {
          plants: {
            ...prev.garden.plants,
            water: adjustPlant(prev.garden.plants.water, -points, dayKey),
          },
        },
      };
    });

    pushToast(`Removed ${removed.amountMl} ml entry.`, 'Restore', () => {
      commitState((prev) => {
        const log = prev.dailyLogs[dayKey] ?? emptyDailyLog(dayKey);
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [dayKey]: {
              ...log,
              waterLogs: [...log.waterLogs, removed],
            },
          },
          garden: {
            plants: {
              ...prev.garden.plants,
              water: adjustPlant(prev.garden.plants.water, points, dayKey),
            },
          },
        };
      });
    });
  }, [commitState, pushToast]);

  const saveSleep = useCallback(
    (bedtime: string, wakeTime: string, quality: SleepQuality) => {
      if (!bedtime || !wakeTime) {
        return { ok: false, error: 'Please enter both a bedtime and a wake time.' };
      }
      if (bedtime === wakeTime) {
        return {
          ok: false,
          error: 'Bedtime and wake time cannot be identical. Please choose different times.',
        };
      }
      const durationMins = calculateSleepMinutes(bedtime, wakeTime);
      if (durationMins < 60) {
        return {
          ok: false,
          error: 'Sleep duration must be at least 1 hour. Double-check AM/PM times.',
        };
      }
      if (durationMins > 16 * 60) {
        return {
          ok: false,
          error: 'Sleep duration looks over 16 hours. Please confirm your bedtime and wake time.',
        };
      }

      const dayKey = getTodayKey();
      const hadSleep = Boolean(stateRef.current.dailyLogs[dayKey]?.sleep);

      commitState((prev) => {
        const log = prev.dailyLogs[dayKey] ?? emptyDailyLog(dayKey);
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [dayKey]: {
              ...log,
              sleep: {
                bedtime,
                wakeTime,
                durationMins,
                quality,
                updatedAt: new Date().toISOString(),
              },
            },
          },
          garden: {
            plants: {
              ...prev.garden.plants,
              sleep: hadSleep
                ? prev.garden.plants.sleep
                : adjustPlant(prev.garden.plants.sleep, 10, dayKey),
            },
          },
        };
      });

      pushToast(hadSleep ? 'Sleep log updated.' : 'Sleep logged (+10 lavender pts).');
      return { ok: true };
    },
    [commitState, pushToast],
  );

  const saveMood = useCallback(
    (level: MoodLevel, tags: string[], note: string) => {
      const dayKey = getTodayKey();
      const hadMood = Boolean(stateRef.current.dailyLogs[dayKey]?.mood);

      commitState((prev) => {
        const log = prev.dailyLogs[dayKey] ?? emptyDailyLog(dayKey);
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [dayKey]: {
              ...log,
              mood: {
                level,
                tags,
                note: note.trim().slice(0, 200),
                updatedAt: new Date().toISOString(),
              },
            },
          },
          garden: {
            plants: {
              ...prev.garden.plants,
              mood: hadMood
                ? prev.garden.plants.mood
                : adjustPlant(prev.garden.plants.mood, 10, dayKey),
            },
          },
        };
      });

      pushToast(hadMood ? 'Mood check-in updated.' : 'Mood saved (+10 daisy pts).');
    },
    [commitState, pushToast],
  );

  return (
    <GlowCycleContext.Provider
      value={{
        state,
        todayLog,
        saveStatus,
        toasts,
        dismissToast,
        pushToast,
        updateState: commitState,
        signUpDemo,
        logInDemo,
        continueAsDemoStudent,
        signOut,
        toggleSkincareStep,
        addWater,
        removeLastWater,
        saveSleep,
        saveMood,
      }}
    >
      {children}
    </GlowCycleContext.Provider>
  );
}

export function useGlowCycle(): GlowCycleContextValue {
  const ctx = useContext(GlowCycleContext);
  if (!ctx) throw new Error('useGlowCycle must be used within GlowCycleProvider');
  return ctx;
}
