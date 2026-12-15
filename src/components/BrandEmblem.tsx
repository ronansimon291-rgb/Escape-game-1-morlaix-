import React from 'react';

export const BrandEmblem: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  if (compact) {
    return (
      <div className="flex items-center gap-2.5 shrink-0">
        <svg
          width="30"
          height="30"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            d="M18 2L31 7.5V17.8C31 25.4 25.5 31.8 18 34C10.5 31.8 5 25.4 5 17.8V7.5L18 2Z"
            fill="#11243E"
            stroke="#F4B400"
            strokeWidth="2"
          />
          <circle cx="18" cy="17.5" r="7.5" stroke="#1E88E5" strokeWidth="1.5" strokeDasharray="3 2" />
          <path d="M18 10V25M10.5 17.5H25.5" stroke="#38BDF8" strokeWidth="1.4" opacity="0.7" />
          <path d="M18 12.5L22.5 21.5H13.5L18 12.5Z" fill="#D92638" stroke="#F4B400" strokeWidth="1.2" />
        </svg>
        <span className="font-[Montserrat] font-extrabold tracking-tight text-white text-sm sm:text-base whitespace-nowrap">
          OPÉRATION SANTA-GPT
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <svg
        width="64"
        height="64"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_6px_16px_rgba(0,0,0,0.55)]"
      >
        <path
          d="M32 3L56 12.5V30.8C56 44.6 46 56.2 32 60.5C18 56.2 8 44.6 8 30.8V12.5L32 3Z"
          fill="#0B192C"
          stroke="#F4B400"
          strokeWidth="2.5"
        />
        <path
          d="M32 8L51 15.6V30.4C51 41.6 42.9 51.1 32 54.8C21.1 51.1 13 41.6 13 30.4V15.6L32 8Z"
          fill="#11243E"
          stroke="#1E88E5"
          strokeWidth="1.2"
          strokeOpacity="0.6"
        />
        <circle cx="32" cy="31" r="14" stroke="#38BDF8" strokeWidth="1.4" strokeDasharray="4 3" opacity="0.75" />
        <circle cx="32" cy="31" r="8" stroke="#F4B400" strokeWidth="1.2" opacity="0.6" />
        <line x1="32" y1="15" x2="32" y2="47" stroke="#38BDF8" strokeWidth="1.2" opacity="0.5" />
        <line x1="16" y1="31" x2="48" y2="31" stroke="#38BDF8" strokeWidth="1.2" opacity="0.5" />
        <path
          d="M32 19L40.5 36.5H23.5L32 19Z"
          fill="#D92638"
          stroke="#F4B400"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="31.5" r="2.2" fill="#FFF7ED" />
      </svg>
      <div>
        <div className="text-xs font-semibold tracking-[0.14em] text-[#F4B400] uppercase">
          24 Décembre · 23h10 · Pôle Nord
        </div>
        <h1 className="font-[Montserrat] font-extrabold text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.08] tracking-tight text-white">
          Opération SANTA-GPT
        </h1>
      </div>
    </div>
  );
};

export const ShieldSocketPip: React.FC<{
  state: 'full' | 'cracked' | 'empty';
}> = ({ state }) => {
  const stroke =
    state === 'full' ? '#1E8A5B' : state === 'cracked' ? '#F57C00' : '#475569';
  const fill =
    state === 'full'
      ? '#1E8A5B'
      : state === 'cracked'
        ? 'rgba(245, 124, 0, 0.25)'
        : 'rgba(15, 23, 42, 0.5)';

  return (
    <svg width="20" height="22" viewBox="0 0 20 22" fill="none" aria-hidden="true">
      <path
        d="M10 1.5L18 4.8V10.8C18 15.6 14.6 19.6 10 21C5.4 19.6 2 15.6 2 10.8V4.8L10 1.5Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.8"
      />
      {state === 'full' && (
        <path d="M6.5 11L9 13.5L13.8 8.2" stroke="#F8FAFC" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {state === 'cracked' && (
        <path d="M10.5 5L8.2 10.2L11.6 11.4L9.2 16.5" stroke="#F57C00" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
};

export const MedalEmblem: React.FC<{
  rank: 1 | 2 | 3;
  size?: number;
}> = ({ rank, size = 36 }) => {
  const palette =
    rank === 1
      ? { rim: '#F4B400', body: '#92600A', inner: '#FEF08A', ribbon: '#D92638' }
      : rank === 2
        ? { rim: '#E2E8F0', body: '#475569', inner: '#F8FAFC', ribbon: '#1E88E5' }
        : { rim: '#E08E55', body: '#6B3416', inner: '#FED7AA', ribbon: '#1E8A5B' };

  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M13 4H27L24 15H16L13 4Z" fill={palette.ribbon} />
      <circle cx="20" cy="24" r="12" fill={palette.body} stroke={palette.rim} strokeWidth="2.4" />
      <circle cx="20" cy="24" r="8.5" stroke={palette.inner} strokeWidth="1.1" strokeOpacity="0.65" />
      <text
        x="20"
        y="28.5"
        textAnchor="middle"
        fill={palette.inner}
        fontFamily="Montserrat, sans-serif"
        fontWeight="800"
        fontSize="12"
      >
        {rank}
      </text>
    </svg>
  );
};
