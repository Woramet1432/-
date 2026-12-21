import React from 'react';

interface FestiveDecorationsProps {
  variant?: 'new_year' | 'christmas';
}

export const FestiveDecorations: React.FC<FestiveDecorationsProps> = ({
  variant,
}) => {
  if (!variant) return null;

  if (variant === 'new_year') {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden"
      >
        {/* Top-left & top-right delicate golden starburst fireworks */}
        <svg
          className="absolute top-2 left-2 opacity-65"
          width="116"
          height="116"
          viewBox="0 0 116 116"
          fill="none"
        >
          <g stroke="#F4D06F" strokeWidth="1.2" strokeLinecap="round">
            <line x1="42" y1="16" x2="42" y2="30" />
            <line x1="42" y1="54" x2="42" y2="68" />
            <line x1="16" y1="42" x2="30" y2="42" />
            <line x1="54" y1="42" x2="68" y2="42" />
            <line x1="23" y1="23" x2="32" y2="32" />
            <line x1="52" y1="52" x2="61" y2="61" />
            <line x1="61" y1="23" x2="52" y2="32" />
            <line x1="32" y1="52" x2="23" y2="61" />
          </g>
          <circle cx="42" cy="42" r="2.2" fill="#FFF2B8" />
          <circle cx="88" cy="24" r="1.8" fill="#F4D06F" />
          <circle cx="96" cy="54" r="1.4" fill="#FFF2B8" opacity="0.8" />
          <circle cx="24" cy="88" r="1.5" fill="#F4D06F" opacity="0.7" />
        </svg>

        <svg
          className="absolute top-2 right-2 opacity-65"
          width="116"
          height="116"
          viewBox="0 0 116 116"
          fill="none"
        >
          <g stroke="#F4D06F" strokeWidth="1.2" strokeLinecap="round">
            <line x1="74" y1="14" x2="74" y2="27" />
            <line x1="74" y1="51" x2="74" y2="64" />
            <line x1="49" y1="39" x2="62" y2="39" />
            <line x1="86" y1="39" x2="99" y2="39" />
            <line x1="56" y1="21" x2="65" y2="30" />
            <line x1="83" y1="48" x2="92" y2="57" />
            <line x1="92" y1="21" x2="83" y2="30" />
            <line x1="65" y1="48" x2="56" y2="57" />
          </g>
          <circle cx="74" cy="39" r="2.2" fill="#FFF2B8" />
          <circle cx="30" cy="26" r="1.6" fill="#F4D06F" />
          <circle cx="100" cy="82" r="1.5" fill="#FFF2B8" opacity="0.75" />
          <circle cx="82" cy="96" r="1.3" fill="#F4D06F" opacity="0.65" />
        </svg>

        {/* Subtle golden confetti flecks near border edges */}
        <svg
          className="absolute inset-x-0 bottom-0 opacity-45"
          width="100%"
          height="120"
          viewBox="0 0 900 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <rect x="64" y="60" width="6" height="2.4" rx="1" transform="rotate(-24 64 60)" fill="#F4D06F" />
          <rect x="148" y="34" width="5" height="2.2" rx="1" transform="rotate(18 148 34)" fill="#FFF2B8" />
          <circle cx="240" cy="78" r="1.8" fill="#F4D06F" />
          <rect x="690" y="52" width="6" height="2.4" rx="1" transform="rotate(28 690 52)" fill="#F4D06F" />
          <rect x="812" y="30" width="5" height="2.2" rx="1" transform="rotate(-20 812 30)" fill="#FFF2B8" />
          <circle cx="780" cy="84" r="1.8" fill="#F4D06F" />
        </svg>

        {/* Tasteful New Year seasonal accent strip right above footer */}
        <div
          className="absolute top-3 left-1/2 -translate-x-1/2 text-[9px] font-semibold tracking-[0.28em] uppercase whitespace-nowrap"
          style={{ color: 'rgba(244, 208, 111, 0.85)' }}
        >
          ✦ Happy New Year ✦
        </div>
      </div>
    );
  }

  // Christmas festive botanical holly corners & delicate gold snow accents
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden"
    >
      {/* Subtle evergreen garland top border ribbon */}
      <svg
        className="absolute top-0 inset-x-0 opacity-75"
        width="100%"
        height="48"
        viewBox="0 0 900 48"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 6 Q112 24 225 8 T450 10 T675 8 T900 6"
          stroke="#D4A85B"
          strokeWidth="1"
          fill="none"
          opacity="0.7"
        />
        {[90, 210, 330, 450, 570, 690, 810].map((cx, idx) => (
          <g key={idx}>
            <circle
              cx={cx}
              cy={idx % 2 === 0 ? 15 : 11}
              r={idx % 2 === 0 ? 3.2 : 2.6}
              fill={idx % 2 === 0 ? '#D4A85B' : '#C92A3A'}
            />
          </g>
        ))}
      </svg>

      {/* Left Holly & Berry sprig */}
      <svg
        className="absolute top-4 left-4 opacity-85"
        width="64"
        height="64"
        viewBox="0 0 64 64"
        fill="none"
      >
        <path
          d="M16 18 C26 12, 34 18, 34 28 C24 30, 16 26, 16 18 Z"
          fill="#24634C"
          stroke="#E8C57B"
          strokeWidth="0.9"
        />
        <path
          d="M16 20 C10 30, 14 40, 24 42 C28 32, 24 24, 16 20 Z"
          fill="#1D5440"
          stroke="#E8C57B"
          strokeWidth="0.9"
        />
        <circle cx="17" cy="19" r="3.4" fill="#C92A3A" />
        <circle cx="22" cy="15" r="2.8" fill="#E03B4C" />
        <circle cx="13" cy="23" r="2.7" fill="#B52231" />
      </svg>

      {/* Right Holly & Berry sprig */}
      <svg
        className="absolute top-4 right-4 opacity-85"
        width="64"
        height="64"
        viewBox="0 0 64 64"
        fill="none"
        style={{ transform: 'scaleX(-1)' }}
      >
        <path
          d="M16 18 C26 12, 34 18, 34 28 C24 30, 16 26, 16 18 Z"
          fill="#24634C"
          stroke="#E8C57B"
          strokeWidth="0.9"
        />
        <path
          d="M16 20 C10 30, 14 40, 24 42 C28 32, 24 24, 16 20 Z"
          fill="#1D5440"
          stroke="#E8C57B"
          strokeWidth="0.9"
        />
        <circle cx="17" cy="19" r="3.4" fill="#C92A3A" />
        <circle cx="22" cy="15" r="2.8" fill="#E03B4C" />
        <circle cx="13" cy="23" r="2.7" fill="#B52231" />
      </svg>

      {/* Subtle golden snowflake dots along the sides */}
      <svg
        className="absolute inset-y-0 left-2 opacity-40"
        width="20"
        height="100%"
        viewBox="0 0 20 800"
        preserveAspectRatio="none"
      >
        {[140, 290, 460, 610, 720].map((cy, idx) => (
          <circle
            key={idx}
            cx={idx % 2 === 0 ? 8 : 13}
            cy={cy}
            r={idx % 2 === 0 ? 1.8 : 1.3}
            fill="#F4E2B8"
          />
        ))}
      </svg>
      <svg
        className="absolute inset-y-0 right-2 opacity-40"
        width="20"
        height="100%"
        viewBox="0 0 20 800"
        preserveAspectRatio="none"
      >
        {[180, 320, 480, 640, 740].map((cy, idx) => (
          <circle
            key={idx}
            cx={idx % 2 === 0 ? 12 : 7}
            cy={cy}
            r={idx % 2 === 0 ? 1.8 : 1.3}
            fill="#F4E2B8"
          />
        ))}
      </svg>

      <div
        className="absolute top-3 left-1/2 -translate-x-1/2 text-[9px] font-semibold tracking-[0.26em] uppercase whitespace-nowrap"
        style={{ color: 'rgba(242, 201, 125, 0.92)' }}
      >
        Merry Christmas &amp; Season&apos;s Greetings
      </div>
    </div>
  );
};
