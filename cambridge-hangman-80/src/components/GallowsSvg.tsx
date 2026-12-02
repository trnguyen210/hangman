import React from 'react';
import { MAX_MISTAKES } from '../game/engine';

interface GallowsSvgProps {
  mistakes: number;
  status: 'playing' | 'won' | 'lost';
  compact?: boolean;
  livesLabel: string;
}

export const GallowsSvg: React.FC<GallowsSvgProps> = ({
  mistakes,
  status,
  compact = false,
  livesLabel,
}) => {
  const remaining = Math.max(0, MAX_MISTAKES - mistakes);
  const figureStroke =
    status === 'lost' ? '#f7a8a8' : status === 'won' ? '#9bd6aa' : '#f4f6ed';

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 210 205"
        className={compact ? 'h-24 w-28 sm:h-36 sm:w-40' : 'h-28 w-32 sm:h-40 sm:w-44 md:h-48 md:w-52'}
        role="img"
        aria-label={`Hangman gallows: ${mistakes} of ${MAX_MISTAKES} mistakes`}
      >
        {/* Subtle chalk dust shadow */}
        <g
          fill="none"
          stroke="rgba(244,246,237,0.14)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22 188 H186" />
        </g>

        {/* Gallows frame */}
        <g
          fill="none"
          stroke="#e8efe9"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M24 186 H184" />
          <path d="M52 186 V18 H138 V42" />
          <path d="M52 44 L78 18" />
        </g>

        {/* Progressive chalk figure (6 mistakes) */}
        <g
          fill="none"
          stroke={figureStroke}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {mistakes >= 1 && (
            <circle cx="138" cy="60" r="18" className="chalk-stroke" />
          )}
          {mistakes >= 2 && (
            <path d="M138 78 V126" className="chalk-stroke" />
          )}
          {mistakes >= 3 && (
            <path d="M138 92 L112 112" className="chalk-stroke" />
          )}
          {mistakes >= 4 && (
            <path d="M138 92 L164 112" className="chalk-stroke" />
          )}
          {mistakes >= 5 && (
            <path d="M138 126 L116 162" className="chalk-stroke" />
          )}
          {mistakes >= 6 && (
            <path d="M138 126 L160 162" className="chalk-stroke" />
          )}
          {/* Subtle eyes on defeat */}
          {status === 'lost' && (
            <g stroke="#f7a8a8" strokeWidth="2.4">
              <path d="M130 55 L134 59 M134 55 L130 59" />
              <path d="M142 55 L146 59 M146 55 L142 59" />
            </g>
          )}
        </g>
      </svg>

      {/* Discrete chalk-pip vitality sockets */}
      <div
        className="mt-1.5 flex items-center gap-2 text-xs text-[#a9c1b5]"
        aria-label={`${livesLabel}: ${remaining} / ${MAX_MISTAKES}`}
      >
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {Array.from({ length: MAX_MISTAKES }, (_, idx) => {
            const intact = idx < remaining;
            return (
              <svg key={idx} viewBox="0 0 14 14" className="h-3.5 w-3.5">
                <rect
                  x="2"
                  y="2"
                  width="10"
                  height="10"
                  rx="2.5"
                  fill={intact ? (remaining <= 2 ? '#e59a6f' : '#9bd6aa') : 'transparent'}
                  stroke={intact ? '#f4f6ed' : 'rgba(244,246,237,0.32)'}
                  strokeWidth="1.5"
                />
                {!intact && (
                  <path
                    d="M4.5 4.5 L9.5 9.5 M9.5 4.5 L4.5 9.5"
                    stroke="#f7a8a8"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                )}
              </svg>
            );
          })}
        </div>
        <span className="font-mono tabular-nums text-[12px] text-[#d6e4dc]">
          {remaining}/{MAX_MISTAKES}
        </span>
      </div>
    </div>
  );
};
