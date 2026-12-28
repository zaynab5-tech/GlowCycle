import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useGlowCycle } from '../context/GlowCycleContext';

// Shows flying flowers when one more habit is finished today
export function Party() {
  const { state, todayLog } = useGlowCycle();
  const water = todayLog.waterLogs.reduce((n, x) => n + x.amountMl, 0) / 250;
  const wins = [
    state.skincareSteps.length > 0 && state.skincareSteps.every((x) => todayLog.skincareCompletedIds.includes(x.id)),
    water >= state.profile.goals.waterGlasses,
    !!todayLog.sleep,
    !!todayLog.mood,
  ].filter(Boolean).length;
  const last = useRef(wins);
  const [party, setParty] = useState(0);
  useEffect(() => {
    if (wins > last.current) setParty((n) => n + 1);
    last.current = wins;
  }, [wins]);
  if (!party) return null;
  return (
    <div className="party" key={party} aria-hidden="true">
      {['🌸', '✨', '🌼', '🎉', '🌷', '💧'].map((e, i) => (
        <span key={e} style={{ '--x': `${(i - 2.5) * 70}px`, '--y': `${i % 2 ? -200 : -120}px` } as CSSProperties}>{e}</span>
      ))}
    </div>
  );
}
