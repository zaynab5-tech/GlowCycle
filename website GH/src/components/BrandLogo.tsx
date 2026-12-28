import { Link } from 'react-router-dom';

interface BrandLogoProps {
  to?: string;
  compact?: boolean;
}

export function BrandLogo({ to = '/', compact = false }: BrandLogoProps) {
  return (
    <Link
      to={to}
      aria-label="GlowCycle Home"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        textDecoration: 'none',
        color: 'var(--gc-on-surface)',
      }}
    >
      <span
        style={{
          width: 38,
          height: 38,
          borderRadius: 12,
          backgroundColor: 'var(--gc-primary-container)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M14 23V12"
            stroke="#3F6B50"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M14 16C7.5 16 5 10.5 7 7C11 6.5 14 10 14 16Z"
            fill="#A8CFB6"
          />
          <path
            d="M14 15C20.5 15 23 9.5 21 6C17 5.5 14 9 14 15Z"
            fill="#F2B8C6"
          />
          <circle cx="14" cy="9" r="3" fill="#9C3F5C" />
        </svg>
      </span>
      {!compact && (
        <span
          style={{
            fontFamily: 'var(--gc-font-display)',
            fontSize: '1.25rem',
            fontWeight: 600,
            letterSpacing: '-0.015em',
            lineHeight: 1,
          }}
        >
          GlowCycle
        </span>
      )}
    </Link>
  );
}
