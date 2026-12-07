import React from 'react';

interface YaldaStringLightsProps {
  themeMode: 'light' | 'dark';
}

interface LightBulb {
  x: number;
  y: number;
  color: string;
  glow: string;
  duration: string;
  delay: string;
}

const BULBS: LightBulb[] = [
  { x: 55, y: 18, color: '#fde68a', glow: 'rgba(253, 230, 138, 0.55)', duration: '4.4s', delay: '0s' },
  { x: 145, y: 27, color: '#fda4af', glow: 'rgba(253, 164, 175, 0.5)', duration: '5.1s', delay: '0.8s' },
  { x: 245, y: 23, color: '#fef08a', glow: 'rgba(254, 240, 138, 0.5)', duration: '4.7s', delay: '1.6s' },
  { x: 350, y: 15, color: '#6ee7b7', glow: 'rgba(110, 231, 183, 0.4)', duration: '5.4s', delay: '0.4s' },
  { x: 455, y: 26, color: '#fde68a', glow: 'rgba(253, 230, 138, 0.55)', duration: '4.2s', delay: '1.2s' },
  { x: 560, y: 22, color: '#fb7185', glow: 'rgba(251, 113, 133, 0.45)', duration: '4.9s', delay: '2.0s' },
  { x: 665, y: 16, color: '#fef08a', glow: 'rgba(254, 240, 138, 0.5)', duration: '5.2s', delay: '0.6s' },
  { x: 770, y: 27, color: '#fda4af', glow: 'rgba(253, 164, 175, 0.5)', duration: '4.6s', delay: '1.4s' },
  { x: 875, y: 22, color: '#fde68a', glow: 'rgba(253, 230, 138, 0.55)', duration: '5.0s', delay: '2.2s' },
  { x: 980, y: 17, color: '#6ee7b7', glow: 'rgba(110, 231, 183, 0.4)', duration: '4.8s', delay: '0.9s' },
  { x: 1085, y: 27, color: '#fef08a', glow: 'rgba(254, 240, 138, 0.5)', duration: '5.3s', delay: '1.7s' },
  { x: 1165, y: 18, color: '#fda4af', glow: 'rgba(253, 164, 175, 0.5)', duration: '4.5s', delay: '0.3s' },
];

export const YaldaStringLights: React.FC<YaldaStringLightsProps> = ({ themeMode }) => {
  const isLight = themeMode === 'light';

  return (
    <div
      className="fixed top-0 inset-x-0 z-40 pointer-events-none overflow-hidden h-9 sm:h-10 select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 44"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        {/* Subtle draped wire */}
        <path
          d="M 0,4 Q 150,34 300,12 Q 450,34 600,14 Q 750,34 900,12 Q 1050,34 1200,4"
          fill="none"
          stroke={isLight ? 'rgba(136, 19, 55, 0.18)' : 'rgba(253, 224, 71, 0.22)'}
          strokeWidth="1.2"
        />

        {/* Soft twinkling bulbs */}
        {BULBS.map((bulb, idx) => (
          <g
            key={idx}
            className="animate-yalda-twinkle"
            style={
              {
                transformOrigin: `${bulb.x}px ${bulb.y}px`,
                '--twinkle-dur': bulb.duration,
                '--twinkle-delay': bulb.delay,
              } as React.CSSProperties
            }
          >
            {/* Gentle ambient halo */}
            <circle
              cx={bulb.x}
              cy={bulb.y + 4}
              r="9"
              fill={bulb.glow}
              opacity={isLight ? '0.45' : '0.65'}
            />
            {/* Tiny cap */}
            <rect
              x={bulb.x - 1.5}
              y={bulb.y - 2}
              width="3"
              height="3"
              rx="0.8"
              fill={isLight ? '#881337' : '#a8a29e'}
              opacity="0.45"
            />
            {/* Soft bulb droplet */}
            <circle
              cx={bulb.x}
              cy={bulb.y + 4}
              r="3.2"
              fill={bulb.color}
              opacity={isLight ? '0.8' : '0.9'}
            />
          </g>
        ))}
      </svg>
    </div>
  );
};
