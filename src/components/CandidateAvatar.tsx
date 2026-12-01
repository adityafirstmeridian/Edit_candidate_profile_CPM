import React from 'react';

interface CandidateAvatarProps {
  name: string;
}

export const CandidateAvatar: React.FC<CandidateAvatarProps> = ({ name }) => {
  return (
    <div
      className="relative flex h-[74px] w-[74px] shrink-0 items-center justify-center rounded-full border border-[#e2e8f0] bg-white p-[3px] shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
      aria-label={`${name} profile avatar`}
    >
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full rounded-full"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="avatar-circle-clip">
            <circle cx="50" cy="50" r="50" />
          </clipPath>
        </defs>
        <g clipPath="url(#avatar-circle-clip)">
          {/* Pastel blue circular backdrop */}
          <rect width="100" height="100" fill="#d0e5f8" />
          {/* Subtle diagonal shading */}
          <polygon points="50,0 100,0 100,100 28,100" fill="#c1dcf5" opacity="0.6" />

          {/* Suit shoulders & torso */}
          <path
            d="M14,102 C16,78 30,72 50,72 C70,72 84,78 86,102 Z"
            fill="#2d4059"
          />
          {/* Darker suit left/right shading */}
          <path d="M14,102 C16,80 28,74 41,73 L46,102 Z" fill="#233347" />

          {/* White shirt V-neck */}
          <polygon points="39,72 50,96 61,72" fill="#ffffff" />

          {/* Red tie */}
          <polygon points="47.5,75 52.5,75 51.5,82 48.5,82" fill="#c0392b" />
          <polygon points="48.5,81 51.5,81 53.5,97 50,101 46.5,97" fill="#d94436" />

          {/* Shirt collar flaps */}
          <polygon points="39,72 47,76 44,82 37,75" fill="#f1f5f9" />
          <polygon points="61,72 53,76 56,82 63,75" fill="#f8fafc" />

          {/* Suit lapels */}
          <polygon points="37,73 46,98 40,98 33,80" fill="#1e2d3f" />
          <polygon points="63,73 54,98 60,98 67,80" fill="#26374d" />

          {/* Neck */}
          <rect x="44" y="61" width="12" height="14" rx="4" fill="#f2c4a8" />
          {/* Neck shadow under chin */}
          <path d="M44,63 Q50,69 56,63 L56,67 Q50,71 44,67 Z" fill="#dfa98b" />

          {/* Ears */}
          <ellipse cx="33.5" cy="46" rx="3.2" ry="5" fill="#eeb99a" />
          <ellipse cx="66.5" cy="46" rx="3.2" ry="5" fill="#eeb99a" />

          {/* Face */}
          <path
            d="M34,39 C34,27 66,27 66,39 L65.5,48 C65.5,58 58,65 50,65 C42,65 34.5,58 34.5,48 Z"
            fill="#f7ccb0"
          />

          {/* Hair */}
          <path
            d="M32.5,43 C31.5,29 39,20 51,20 C62,20 68.5,28 67.5,43 C66.2,37 64,33 59,31.5 C53,30 44,32 38,34 C35.5,35 33.8,38.5 32.5,43 Z"
            fill="#2b303a"
          />
          <path
            d="M38,24 C45,19 57,20 63,26 C57,25 46,26 39,30 Z"
            fill="#383e4a"
          />

          {/* Eyebrows */}
          <path d="M39,40 Q42.5,38.5 46,39.8" stroke="#2b303a" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M54,39.8 Q57.5,38.5 61,40" stroke="#2b303a" strokeWidth="1.6" strokeLinecap="round" fill="none" />

          {/* Eyes */}
          <circle cx="42.5" cy="44.5" r="1.7" fill="#1f2937" />
          <circle cx="57.5" cy="44.5" r="1.7" fill="#1f2937" />

          {/* Subtle nose */}
          <path d="M50,45 L49,51.5 L51.5,52" stroke="#d99f7e" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />

          {/* Gentle smile */}
          <path d="M45.5,56.5 Q50,59.5 54.5,56.5" stroke="#b97b62" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </g>
      </svg>
    </div>
  );
};
