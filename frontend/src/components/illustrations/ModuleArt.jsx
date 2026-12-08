import React from 'react';

/**
 * Module illustrations.
 *
 * Hand-built SVG instead of raster art: the palette is locked to the design
 * tokens, the files cost ~2 KB each, they stay sharp at any density and they
 * need no network request. Geometry is flat with one soft shadow, matching the
 * "assessment hall" direction — paper, ink, one blue mark.
 */

const PALETTE = {
  brand: '#2f80ed',
  deep: '#1967d1',
  light: '#e9f4ff',
  deepTint: '#ddeefe',
  paper: '#ffffff',
  line: '#cfe4ff',
  ink: '#0f172a',
};

const baseProps = {
  viewBox: '0 0 160 160',
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
  focusable: 'false',
  'aria-hidden': 'true',
};

const shadow = (id) => (
  <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#1967d1" floodOpacity="0.14" />
  </filter>
);

export function ResumeScreeningArt({ className = '' }) {
  return (
    <svg {...baseProps} className={className}>
      <defs>
        {shadow('rs-shadow')}
        <linearGradient id="rs-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={PALETTE.brand} stopOpacity="0" />
          <stop offset="50%" stopColor={PALETTE.brand} stopOpacity="0.32" />
          <stop offset="100%" stopColor={PALETTE.brand} stopOpacity="0" />
        </linearGradient>
      </defs>

      <g filter="url(#rs-shadow)">
        <rect x="30" y="26" width="80" height="102" rx="9" fill={PALETTE.deepTint} transform="rotate(-9 70 77)" />
        <rect x="40" y="28" width="82" height="104" rx="9" fill={PALETTE.light} transform="rotate(-4 81 80)" />
        <rect x="50" y="30" width="84" height="106" rx="10" fill={PALETTE.paper} stroke={PALETTE.line} />
      </g>

      <rect x="62" y="44" width="34" height="7" rx="3.5" fill={PALETTE.deep} />
      <rect x="62" y="60" width="60" height="5" rx="2.5" fill={PALETTE.deepTint} />
      <rect x="62" y="71" width="52" height="5" rx="2.5" fill={PALETTE.deepTint} />
      <rect x="62" y="82" width="58" height="5" rx="2.5" fill={PALETTE.deepTint} />
      <rect x="62" y="93" width="40" height="5" rx="2.5" fill={PALETTE.deepTint} />

      <rect x="46" y="80" width="92" height="18" fill="url(#rs-beam)" />

      <circle cx="112" cy="112" r="15" fill={PALETTE.brand} filter="url(#rs-shadow)" />
      <path d="M105 112.5l5 5 9.5-10" stroke={PALETTE.paper} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      <circle cx="128" cy="88" r="9" fill={PALETTE.paper} stroke={PALETTE.brand} strokeWidth="2.5" />
      <path d="M124.5 88l2.5 2.5 4.5-5" stroke={PALETTE.brand} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function VideoInterviewArt({ className = '' }) {
  const bars = [26, 44, 62, 36, 54];
  return (
    <svg {...baseProps} className={className}>
      <defs>{shadow('vi-shadow')}</defs>

      <g filter="url(#vi-shadow)">
        <rect x="30" y="34" width="76" height="76" rx="24" fill={PALETTE.light} stroke={PALETTE.line} />
        <circle cx="68" cy="72" r="26" fill={PALETTE.paper} stroke={PALETTE.brand} strokeWidth="6" />
        <circle cx="68" cy="72" r="12" fill={PALETTE.brand} />
        <circle cx="60" cy="64" r="3.5" fill={PALETTE.paper} opacity="0.85" />
      </g>

      <g fill={PALETTE.deep}>
        {bars.map((height, i) => (
          <rect
            key={i}
            x={98 + i * 10}
            y={72 - height / 2}
            width="5"
            height={height}
            rx="2.5"
            opacity={i === 2 ? 1 : 0.55}
          />
        ))}
      </g>

      <rect x="30" y="120" width="100" height="8" rx="4" fill={PALETTE.deepTint} />
      <rect x="30" y="120" width="46" height="8" rx="4" fill={PALETTE.brand} />
    </svg>
  );
}

export function CodingAssessmentArt({ className = '' }) {
  return (
    <svg {...baseProps} className={className}>
      <defs>
        {shadow('ca-shadow')}
        <linearGradient id="ca-card" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={PALETTE.paper} />
          <stop offset="100%" stopColor={PALETTE.light} />
        </linearGradient>
      </defs>

      <g filter="url(#ca-shadow)">
        <rect x="22" y="40" width="98" height="76" rx="12" fill="url(#ca-card)" stroke={PALETTE.line} />
        <rect x="22" y="40" width="98" height="16" rx="12" fill={PALETTE.deepTint} />
        <circle cx="34" cy="48" r="2.6" fill={PALETTE.brand} />
        <circle cx="43" cy="48" r="2.6" fill={PALETTE.brand} opacity="0.55" />
        <circle cx="52" cy="48" r="2.6" fill={PALETTE.brand} opacity="0.28" />
      </g>

      <g stroke={PALETTE.deep} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M52 68l-9 9 9 9" />
        <path d="M78 68l9 9-9 9" />
      </g>
      <rect x="64" y="88" width="12" height="4" rx="2" fill={PALETTE.brand} />

      <g filter="url(#ca-shadow)">
        <circle cx="118" cy="104" r="20" fill={PALETTE.brand} />
        <circle cx="118" cy="104" r="14" fill="none" stroke={PALETTE.paper} strokeWidth="2" opacity="0.5" />
        <path d="M110 104.5l5 5 11-11" stroke={PALETTE.paper} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function ProjectAnalysisArt({ className = '' }) {
  return (
    <svg {...baseProps} className={className}>
      <defs>
        {shadow('pa-shadow')}
        <linearGradient id="pa-lens" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={PALETTE.paper} stopOpacity="0.95" />
          <stop offset="100%" stopColor={PALETTE.light} stopOpacity="0.8" />
        </linearGradient>
      </defs>

      <g filter="url(#pa-shadow)">
        <rect x="30" y="86" width="82" height="30" rx="8" fill={PALETTE.deepTint} />
        <rect x="34" y="62" width="82" height="30" rx="8" fill={PALETTE.light} stroke={PALETTE.line} />
        <rect x="38" y="38" width="82" height="30" rx="8" fill={PALETTE.paper} stroke={PALETTE.line} />
      </g>

      <g fill={PALETTE.brand}>
        <rect x="48" y="48" width="20" height="4" rx="2" />
        <rect x="74" y="48" width="34" height="4" rx="2" opacity="0.45" />
        <rect x="48" y="58" width="46" height="3" rx="1.5" opacity="0.3" />
      </g>
      <g fill={PALETTE.deep} opacity="0.35">
        <rect x="44" y="72" width="26" height="3" rx="1.5" />
        <rect x="44" y="81" width="52" height="3" rx="1.5" />
      </g>
      <g fill={PALETTE.deep} opacity="0.25">
        <rect x="40" y="96" width="30" height="3" rx="1.5" />
        <rect x="40" y="105" width="44" height="3" rx="1.5" />
      </g>

      <g filter="url(#pa-shadow)">
        <circle cx="98" cy="72" r="24" fill="url(#pa-lens)" stroke={PALETTE.brand} strokeWidth="5" />
        <path d="M115 89l14 14" stroke={PALETTE.deep} strokeWidth="8" strokeLinecap="round" />
      </g>
      <path d="M87 70l6 6 12-13" stroke={PALETTE.brand} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function JobPortalArt({ className = '' }) {
  return (
    <svg {...baseProps} className={className}>
      <defs>{shadow('jp-shadow')}</defs>

      <g filter="url(#jp-shadow)">
        <rect x="88" y="30" width="44" height="60" rx="6" fill={PALETTE.paper} stroke={PALETTE.line} />
      </g>
      <g fill={PALETTE.deepTint}>
        <rect x="96" y="42" width="28" height="4" rx="2" />
        <rect x="96" y="52" width="22" height="4" rx="2" />
        <rect x="96" y="62" width="26" height="4" rx="2" />
        <rect x="96" y="72" width="16" height="4" rx="2" />
      </g>
      <rect x="96" y="80" width="18" height="4" rx="2" fill={PALETTE.brand} />

      <g filter="url(#jp-shadow)">
        <rect x="24" y="76" width="72" height="52" rx="10" fill={PALETTE.brand} />
        <rect x="24" y="76" width="72" height="16" rx="10" fill={PALETTE.deep} />
        <path d="M48 76v-8a6 6 0 016-6h12a6 6 0 016 6v8" stroke={PALETTE.deep} strokeWidth="5" />
        <rect x="56" y="94" width="8" height="14" rx="3" fill={PALETTE.paper} opacity="0.9" />
      </g>

      <g transform="rotate(-12 108 112)">
        <rect x="92" y="104" width="34" height="16" rx="8" fill={PALETTE.light} stroke={PALETTE.brand} strokeWidth="2" />
        <circle cx="101" cy="112" r="2.5" fill={PALETTE.brand} />
        <rect x="107" y="110" width="13" height="4" rx="2" fill={PALETTE.deep} opacity="0.5" />
      </g>
    </svg>
  );
}

export const MODULE_ART = {
  'resume-screening': ResumeScreeningArt,
  'video-interview': VideoInterviewArt,
  'coding-assessment': CodingAssessmentArt,
  'project-analysis': ProjectAnalysisArt,
  'job-portal': JobPortalArt,
};

export default MODULE_ART;
