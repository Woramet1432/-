import React from 'react';
import { ThemeTokens } from '../types';

interface StageIllustrationProps {
  theme: ThemeTokens;
  stageTitle: string;
  stageSubtitle: string;
  showLights: boolean;
}

export const StageIllustration: React.FC<StageIllustrationProps> = ({
  theme,
  stageTitle,
  stageSubtitle,
  showLights,
}) => {
  const lightOpacity = theme.isDark ? 0.22 : 0.1;

  return (
    <div className="relative w-full flex flex-col items-center justify-end select-none">
      <svg
        viewBox="0 0 540 124"
        className="w-full h-auto max-w-[540px] overflow-visible"
        role="img"
        aria-label={stageTitle}
      >
        <defs>
          <linearGradient id="stageBeamLeft" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor={theme.stageAccent} stopOpacity={lightOpacity * 1.4} />
            <stop offset="100%" stopColor={theme.stageAccent} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="stageBeamCenter" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor={theme.stageAccent} stopOpacity={lightOpacity * 1.8} />
            <stop offset="100%" stopColor={theme.stageAccent} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle spotlight cones radiating down */}
        {showLights && (
          <g>
            <polygon points="150,24 90,118 210,118" fill="url(#stageBeamLeft)" />
            <polygon points="270,24 195,124 345,124" fill="url(#stageBeamCenter)" />
            <polygon points="390,24 330,118 450,118" fill="url(#stageBeamLeft)" />
          </g>
        )}

        {/* Outer truss pillars */}
        <g stroke={theme.stageTruss} strokeWidth="1.2" fill="none" opacity="0.9">
          {/* Left pillar */}
          <rect x="64" y="14" width="12" height="86" />
          <line x1="64" y1="26" x2="76" y2="38" />
          <line x1="76" y1="26" x2="64" y2="38" />
          <line x1="64" y1="42" x2="76" y2="54" />
          <line x1="76" y1="42" x2="64" y2="54" />
          <line x1="64" y1="58" x2="76" y2="70" />
          <line x1="76" y1="58" x2="64" y2="70" />
          <line x1="64" y1="74" x2="76" y2="86" />
          <line x1="76" y1="74" x2="64" y2="86" />

          {/* Right pillar */}
          <rect x="464" y="14" width="12" height="86" />
          <line x1="464" y1="26" x2="476" y2="38" />
          <line x1="476" y1="26" x2="464" y2="38" />
          <line x1="464" y1="42" x2="476" y2="54" />
          <line x1="476" y1="42" x2="464" y2="54" />
          <line x1="464" y1="58" x2="476" y2="70" />
          <line x1="476" y1="58" x2="464" y2="70" />
          <line x1="464" y1="74" x2="476" y2="86" />
          <line x1="476" y1="74" x2="464" y2="86" />

          {/* Overhead horizontal truss */}
          <rect x="52" y="10" width="436" height="10" />
          {Array.from({ length: 24 }).map((_, i) => {
            const x = 56 + i * 18;
            return (
              <line
                key={i}
                x1={x}
                y1={10}
                x2={x + 12}
                y2={20}
                strokeWidth="0.9"
                opacity="0.75"
              />
            );
          })}
        </g>

        {/* Lighting fixture dots on overhead truss */}
        {[120, 150, 195, 235, 270, 305, 345, 390, 420].map((cx, i) => (
          <g key={i}>
            <rect
              x={cx - 4}
              y={20}
              width="8"
              height="6"
              rx="1.5"
              fill={theme.stageSpeaker}
            />
            {showLights && (
              <circle
                cx={cx}
                cy={26}
                r="2.4"
                fill={theme.stageAccent}
                opacity={i % 2 === 0 ? 0.95 : 0.7}
              />
            )}
          </g>
        ))}

        {/* Left line-array speaker stack */}
        <g fill={theme.stageSpeaker}>
          <rect x="86" y="28" width="24" height="8" rx="1.5" />
          <rect x="86" y="38" width="24" height="8" rx="1.5" />
          <rect x="86" y="48" width="24" height="8" rx="1.5" />
          <rect x="84" y="58" width="28" height="10" rx="1.5" />
          <line x1="89" y1="63" x2="107" y2="63" stroke={theme.stageAccent} strokeWidth="0.8" opacity="0.6" />
        </g>

        {/* Right line-array speaker stack */}
        <g fill={theme.stageSpeaker}>
          <rect x="430" y="28" width="24" height="8" rx="1.5" />
          <rect x="430" y="38" width="24" height="8" rx="1.5" />
          <rect x="430" y="48" width="24" height="8" rx="1.5" />
          <rect x="428" y="58" width="28" height="10" rx="1.5" />
          <line x1="433" y1="63" x2="451" y2="63" stroke={theme.stageAccent} strokeWidth="0.8" opacity="0.6" />
        </g>

        {/* Main stage backdrop screen */}
        <rect
          x="120"
          y="30"
          width="300"
          height="58"
          rx="4"
          fill={theme.stageDeck}
          stroke={theme.stageAccent}
          strokeWidth="1.4"
        />
        <rect
          x="125"
          y="35"
          width="290"
          height="48"
          rx="2"
          fill="none"
          stroke={theme.stageAccent}
          strokeWidth="0.6"
          opacity="0.5"
        />

        {/* Stage signage */}
        <text
          x="270"
          y="58"
          textAnchor="middle"
          fill={theme.stageText}
          style={{
            fontSize: '18px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            fontFamily: '"IBM Plex Sans Thai", sans-serif',
          }}
        >
          {stageTitle}
        </text>
        {stageSubtitle && (
          <text
            x="270"
            y="74"
            textAnchor="middle"
            fill={theme.isDark ? theme.stageAccent : theme.id === 'editorial_ivory' ? '#334155' : '#E8D2A0'}
            style={{
              fontSize: '10px',
              fontWeight: 500,
              letterSpacing: '0.04em',
              fontFamily: '"IBM Plex Sans Thai", sans-serif',
            }}
          >
            {stageSubtitle}
          </text>
        )}

        {/* Stage raised apron & front fascia */}
        <polygon
          points="70,88 470,88 492,102 48,102"
          fill={theme.stageDeck}
          stroke={theme.stageAccent}
          strokeWidth="1"
          opacity="0.95"
        />
        <rect
          x="48"
          y="102"
          width="444"
          height="13"
          rx="1.5"
          fill={theme.stageDeckSide}
        />
        <line
          x1="48"
          y1="103"
          x2="492"
          y2="103"
          stroke={theme.stageAccent}
          strokeWidth="1.4"
        />

        {/* Subtle front center stairs */}
        <g fill={theme.stageDeck} stroke={theme.stageAccent} strokeWidth="0.7">
          <rect x="242" y="106" width="56" height="4" />
          <rect x="238" y="110" width="64" height="5" />
        </g>

        {/* Subwoofers on stage apron */}
        <rect x="78" y="80" width="32" height="19" rx="2" fill={theme.stageSpeaker} stroke={theme.stageTruss} strokeWidth="0.6" />
        <rect x="430" y="80" width="32" height="19" rx="2" fill={theme.stageSpeaker} stroke={theme.stageTruss} strokeWidth="0.6" />
      </svg>
    </div>
  );
};
