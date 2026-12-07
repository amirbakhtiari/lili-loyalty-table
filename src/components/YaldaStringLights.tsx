import React from 'react';

interface YaldaStringLightsProps {
  themeMode: 'light' | 'dark';
}

interface LightBulb {
  left: string;
  top: string;
  colorClass: string;
  glowStyle: string;
  duration: string;
  delay: string;
  hideOnMobile?: boolean;
}

const BULBS: LightBulb[] = [
  { left: '4%', top: '8px', colorClass: 'bg-amber-300', glowStyle: 'rgba(253, 224, 71, 0.7)', duration: '4.4s', delay: '0s' },
  { left: '12.5%', top: '16px', colorClass: 'bg-rose-400', glowStyle: 'rgba(251, 113, 133, 0.7)', duration: '5.1s', delay: '0.8s' },
  { left: '21%', top: '12px', colorClass: 'bg-yellow-200', glowStyle: 'rgba(254, 240, 138, 0.65)', duration: '4.7s', delay: '1.6s', hideOnMobile: true },
  { left: '29%', top: '7px', colorClass: 'bg-emerald-400', glowStyle: 'rgba(52, 211, 153, 0.6)', duration: '5.4s', delay: '0.4s' },
  { left: '37.5%', top: '16px', colorClass: 'bg-amber-300', glowStyle: 'rgba(253, 224, 71, 0.7)', duration: '4.2s', delay: '1.2s' },
  { left: '46%', top: '11px', colorClass: 'bg-rose-400', glowStyle: 'rgba(251, 113, 133, 0.65)', duration: '4.9s', delay: '2.0s', hideOnMobile: true },
  { left: '54%', top: '11px', colorClass: 'bg-yellow-200', glowStyle: 'rgba(254, 240, 138, 0.7)', duration: '5.2s', delay: '0.6s' },
  { left: '62.5%', top: '16px', colorClass: 'bg-emerald-400', glowStyle: 'rgba(52, 211, 153, 0.6)', duration: '4.6s', delay: '1.4s' },
  { left: '71%', top: '12px', colorClass: 'bg-amber-300', glowStyle: 'rgba(253, 224, 71, 0.7)', duration: '5.0s', delay: '2.2s', hideOnMobile: true },
  { left: '79%', top: '7px', colorClass: 'bg-rose-400', glowStyle: 'rgba(251, 113, 133, 0.7)', duration: '4.8s', delay: '0.9s' },
  { left: '87.5%', top: '16px', colorClass: 'bg-yellow-200', glowStyle: 'rgba(254, 240, 138, 0.7)', duration: '5.3s', delay: '1.7s' },
  { left: '96%', top: '8px', colorClass: 'bg-emerald-400', glowStyle: 'rgba(52, 211, 153, 0.6)', duration: '4.5s', delay: '0.3s' },
];

export const YaldaStringLights: React.FC<YaldaStringLightsProps> = ({ themeMode }) => {
  const isLight = themeMode === 'light';

  return (
    <div
      className="fixed top-0 inset-x-0 z-[45] pointer-events-none overflow-hidden h-12 select-none"
      aria-hidden="true"
    >
      {/* Delicate curved wire */}
      <svg
        viewBox="0 0 1200 36"
        preserveAspectRatio="none"
        className="w-full h-9 block"
      >
        <path
          d="M 0,2 Q 150,28 300,6 Q 450,28 600,6 Q 750,28 900,6 Q 1050,28 1200,2"
          fill="none"
          stroke={isLight ? 'rgba(136, 19, 55, 0.25)' : 'rgba(253, 224, 71, 0.28)'}
          strokeWidth="1.4"
        />
      </svg>

      {/* Crisp round/teardrop glowing bulbs */}
      {BULBS.map((bulb, idx) => (
        <div
          key={idx}
          className={`absolute -translate-x-1/2 flex flex-col items-center animate-yalda-twinkle ${
            bulb.hideOnMobile ? 'hidden sm:flex' : 'flex'
          }`}
          style={
            {
              left: bulb.left,
              top: bulb.top,
              '--twinkle-dur': bulb.duration,
              '--twinkle-delay': bulb.delay,
            } as React.CSSProperties
          }
        >
          {/* Socket cap */}
          <span
            className={`w-1.5 h-1 rounded-t-xs ${
              isLight ? 'bg-rose-950/60' : 'bg-stone-400/70'
            }`}
          />
          {/* Bulb with soft halo */}
          <div className="relative flex items-center justify-center">
            <span
              className="absolute w-6 h-6 rounded-full blur-[5px]"
              style={{
                backgroundColor: bulb.glowStyle,
                opacity: isLight ? 0.55 : 0.85,
              }}
            />
            <span
              className={`relative w-2.5 h-3.5 rounded-full ${bulb.colorClass} shadow-xs`}
              style={{
                boxShadow: `0 0 8px ${bulb.glowStyle}`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
