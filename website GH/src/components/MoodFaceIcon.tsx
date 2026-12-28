import type { MoodLevel } from '../data/types';

interface MoodFaceIconProps {
  level: MoodLevel;
  size?: number;
}

/** Simple soft flat-geometric botanical mood faces (no emoji dependency). */
export function MoodFaceIcon({ level, size = 32 }: MoodFaceIconProps) {
  const fills: Record<MoodLevel, string> = {
    5: '#DCEBE1',
    4: '#D9ECF5',
    3: '#FBF1DC',
    2: '#EAE3F8',
    1: '#FADDE5',
  };
  const stroke: Record<MoodLevel, string> = {
    5: '#163522',
    4: '#123A4C',
    3: '#4A2E07',
    2: '#281B4A',
    1: '#4A1829',
  };

  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill={fills[level]} stroke={stroke[level]} strokeWidth="1.6" />
      {/* Eyes */}
      <circle cx="12.5" cy="15" r="1.8" fill={stroke[level]} />
      <circle cx="23.5" cy="15" r="1.8" fill={stroke[level]} />
      {/* Mouth */}
      {level === 5 && (
        <path d="M11 21.5C13 25.5 23 25.5 25 21.5" stroke={stroke[level]} strokeWidth="2" strokeLinecap="round" />
      )}
      {level === 4 && (
        <path d="M12.5 22C14.8 24.4 21.2 24.4 23.5 22" stroke={stroke[level]} strokeWidth="2" strokeLinecap="round" />
      )}
      {level === 3 && (
        <line x1="13" y1="22.5" x2="23" y2="22.5" stroke={stroke[level]} strokeWidth="2" strokeLinecap="round" />
      )}
      {level === 2 && (
        <path d="M13 23.5C15 21.8 21 21.8 23 23.5" stroke={stroke[level]} strokeWidth="2" strokeLinecap="round" />
      )}
      {level === 1 && (
        <path d="M12.5 24C15.2 21 20.8 21 23.5 24" stroke={stroke[level]} strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  );
}
