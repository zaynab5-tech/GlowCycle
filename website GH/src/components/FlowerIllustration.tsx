import type { GrowthStage, PillarKey } from '../data/types';

interface FlowerIllustrationProps {
  pillar: PillarKey;
  stage: GrowthStage;
  isResting?: boolean;
  size?: number;
  className?: string;
}

/**
 * Original minimal flat-geometric SVG illustrations for GlowCycle's virtual garden.
 * Each pillar has a unique flower silhouette for WCAG 1.4.1 (never color alone).
 * Resting plants keep exact height & vibrant shape with a soft lavender crescent badge.
 */
export function FlowerIllustration({
  pillar,
  stage,
  isResting = false,
  size = 112,
  className,
}: FlowerIllustrationProps) {
  const label = `${pillar} plant at stage ${stage}${isResting ? ', resting safely' : ''}`;

  const palette = {
    skincare: { petal: '#F2B8C6', petalDark: '#E39AAE', core: '#9C3F5C', accent: '#FADDE5' },
    water: { petal: '#B8DCEB', petalDark: '#8FC3D8', core: '#2F657E', accent: '#D9ECF5' },
    sleep: { petal: '#C8B8EA', petalDark: '#A894D9', core: '#63518E', accent: '#EAE3F8' },
    mood: { petal: '#FBF1DC', petalDark: '#F0DFB8', core: '#3F6B50', accent: '#DCEBE1' },
  }[pillar];

  const stemColor = '#4E7C60';
  const leafColor = '#A8CFB6';
  const leafShade = '#84B596';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      role="img"
      aria-label={label}
      key={stage}
      className={`gc-flower ${className ?? ''}`}
      style={{
        filter: isResting ? 'saturate(0.86)' : undefined,
        transition: 'filter 300ms ease',
      }}
    >
      {/* Subtle sunlit halo */}
      <circle
        cx="60"
        cy="56"
        r="40"
        fill={isResting ? '#EAE3F8' : '#FBF1DC'}
        opacity={isResting ? 0.65 : 0.72}
      />

      {/* Terracotta pot */}
      <g>
        {/* Soil mound */}
        <ellipse cx="60" cy="84" rx="22" ry="5" fill="#9E8272" />
        {/* Pot body */}
        <path
          d="M39 85H81L75 108C74.5 110.2 72.5 111.5 70.2 111.5H49.8C47.5 111.5 45.5 110.2 45 108L39 85Z"
          fill="#D59A86"
        />
        {/* Pot rim */}
        <rect x="35" y="79" width="50" height="8" rx="4" fill="#C4846F" />
        {/* Pot highlight stripe */}
        <path d="M44 91H76" stroke="#E4B3A2" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
      </g>

      {/* Stage 0 — Seed */}
      {stage === 0 && (
        <g>
          <ellipse cx="60" cy="81" rx="5.5" ry="3.8" fill="#6F5143" />
          <circle cx="58.5" cy="80" r="1.2" fill="#A98C7C" />
        </g>
      )}

      {/* Stage 1 — Sprout */}
      {stage >= 1 && (
        <g>
          <path
            d={
              stage === 1
                ? 'M60 83V65'
                : stage === 2
                  ? 'M60 83V53'
                  : 'M60 83V46'
            }
            stroke={stemColor}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Left cotyledon leaf */}
          <path
            d="M60 72C48 72 42 63 45 58C52 57 58 63 60 72Z"
            fill={leafColor}
          />
          {/* Right cotyledon leaf */}
          <path
            d="M60 70C72 70 78 61 75 56C68 55 62 61 60 70Z"
            fill={leafShade}
          />
        </g>
      )}

      {/* Extra foliage for stages 3 & 4 */}
      {stage >= 3 && (
        <g>
          <path
            d="M60 62C49 62 46 53 50 49C55 49 59 55 60 62Z"
            fill={leafShade}
          />
          <path
            d="M60 60C71 60 74 51 70 47C65 47 61 53 60 60Z"
            fill={leafColor}
          />
        </g>
      )}

      {/* Stage 2 — Bud */}
      {stage === 2 && (
        <g>
          <path
            d="M60 35C52 38 51 48 60 54C69 48 68 38 60 35Z"
            fill={palette.petal}
            stroke={palette.petalDark}
            strokeWidth="1.5"
          />
          <path
            d="M54 50C57 53 63 53 66 50"
            stroke={stemColor}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Stage 3 & 4 — Unique Flower Species Silhouette */}
      {stage >= 3 && pillar === 'skincare' && (
        <g>
          {/* Blush Peony — soft layered rounded petals */}
          {stage === 4 && (
            <>
              <circle cx="46" cy="40" r="10.5" fill={palette.petalDark} opacity="0.88" />
              <circle cx="74" cy="40" r="10.5" fill={palette.petalDark} opacity="0.88" />
              <circle cx="60" cy="28" r="11" fill={palette.petalDark} opacity="0.9" />
            </>
          )}
          <circle cx="51" cy="36" r="10" fill={palette.petal} />
          <circle cx="69" cy="36" r="10" fill={palette.petal} />
          <circle cx="60" cy="44" r="10" fill={palette.petal} />
          <circle cx="60" cy="34" r="9.5" fill={palette.accent} />
          <circle cx="60" cy="38" r="6" fill={palette.core} />
        </g>
      )}

      {stage >= 3 && pillar === 'water' && (
        <g>
          {/* Dew Mist Lily — bell petals & droplet */}
          <path
            d="M60 22C47 26 42 40 48 49C53 45 57 42 60 44C63 42 67 45 72 49C78 40 73 26 60 22Z"
            fill={palette.petal}
            stroke={palette.petalDark}
            strokeWidth="1.5"
          />
          {stage === 4 && (
            <>
              <path
                d="M44 37C38 38 37 44 41 47C45 45 46 41 44 37Z"
                fill={palette.accent}
              />
              <path
                d="M76 37C82 38 83 44 79 47C75 45 74 41 76 37Z"
                fill={palette.accent}
              />
            </>
          )}
          <path
            d="M60 31C57 36 55 39 55 41.5C55 44.3 57.2 46.5 60 46.5C62.8 46.5 65 44.3 65 41.5C65 39 63 36 60 31Z"
            fill={palette.core}
          />
        </g>
      )}

      {stage >= 3 && pillar === 'sleep' && (
        <g>
          {/* Lavender Sprig — tall stacked flower buds */}
          <ellipse cx="60" cy="24" rx="5.5" ry="4.5" fill={palette.core} />
          <ellipse cx="52" cy="31" rx="5.5" ry="4" fill={palette.petal} />
          <ellipse cx="68" cy="31" rx="5.5" ry="4" fill={palette.petalDark} />
          <ellipse cx="51" cy="39" rx="6" ry="4.2" fill={palette.petalDark} />
          <ellipse cx="69" cy="39" rx="6" ry="4.2" fill={palette.petal} />
          {stage === 4 && (
            <>
              <ellipse cx="53" cy="47" rx="5.5" ry="3.8" fill={palette.petal} />
              <ellipse cx="67" cy="47" rx="5.5" ry="3.8" fill={palette.petalDark} />
              <ellipse cx="60" cy="34" rx="5" ry="4" fill={palette.accent} />
            </>
          )}
        </g>
      )}

      {stage >= 3 && pillar === 'mood' && (
        <g>
          {/* Sage Chamomile Daisy — radial cream petals & sage center */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
            if (stage === 3 && (angle === 45 || angle === 225)) return null;
            return (
              <ellipse
                key={angle}
                cx="60"
                cy="25"
                rx="4.8"
                ry="10"
                fill={palette.petal}
                stroke={palette.petalDark}
                strokeWidth="1"
                transform={`rotate(${angle} 60 39)`}
              />
            );
          })}
          <circle cx="60" cy="39" r="7.5" fill={palette.core} />
          <circle cx="58" cy="37" r="2" fill="#A8CFB6" opacity="0.7" />
        </g>
      )}

      {/* Stage 4 sparkle dots */}
      {stage === 4 && !isResting && (
        <g fill={palette.core} opacity="0.75">
          <circle cx="29" cy="34" r="2.5" />
          <circle cx="91" cy="29" r="2" />
          <circle cx="88" cy="52" r="2.5" />
        </g>
      )}

      {/* Resting lavender crescent + zzz badge (never wilts!) */}
      {isResting && (
        <g transform="translate(74, 14)">
          <rect x="0" y="0" width="34" height="24" rx="12" fill="#EAE3F8" stroke="#63518E" strokeWidth="1.5" />
          <path
            d="M12.5 7.5A4.8 4.8 0 1 0 16.6 15A3.9 3.9 0 1 1 12.5 7.5Z"
            fill="#63518E"
          />
          <text
            x="20"
            y="16"
            fill="#281B4A"
            fontSize="8.5"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            zz
          </text>
        </g>
      )}
    </svg>
  );
}
