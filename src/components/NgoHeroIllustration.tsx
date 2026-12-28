import React from "react";

export const NgoHeroIllustration: React.FC<{ className?: string }> = ({ className = "w-full h-auto max-h-[420px]" }) => {
  return (
    <svg
      viewBox="0 0 520 440"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} object-contain`}
      role="img"
      aria-label="Illustration of caring hands nurturing community growth, education, and healthcare"
    >
      <defs>
        {/* Gradients */}
        <linearGradient id="primaryGreenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#16A34A" />
          <stop offset="100%" stopColor="#166534" />
        </linearGradient>

        <linearGradient id="lightGreenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DCFCE7" />
          <stop offset="100%" stopColor="#F0FDF4" />
        </linearGradient>

        <linearGradient id="emeraldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#16A34A" />
        </linearGradient>

        <filter id="subtleGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="12" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Ambient background aura (transparent base) */}
      <circle cx="260" cy="220" r="170" fill="#F0FDF4" opacity="0.85" />
      <circle cx="260" cy="220" r="130" fill="#DCFCE7" opacity="0.6" />

      {/* Decorative orbital rings */}
      <circle cx="260" cy="220" r="190" stroke="#16A34A" strokeWidth="1.5" strokeDasharray="6 8" opacity="0.3" />
      <circle cx="260" cy="220" r="210" stroke="#22C55E" strokeWidth="1" opacity="0.2" />

      {/* Floating impact icons around the centerpiece */}
      {/* 1. Water Drop (Clean Water) */}
      <g transform="translate(90, 110)">
        <circle cx="28" cy="28" r="26" fill="#FFFFFF" stroke="#16A34A" strokeWidth="1.5" filter="url(#subtleGlow)" />
        <path
          d="M28 17 C28 17, 19 28, 19 33 C19 38 23 41 28 41 C33 41 37 38 37 33 C37 28, 28 17, 28 17 Z"
          fill="#16A34A"
        />
      </g>

      {/* 2. Medical Cross (Healthcare) */}
      <g transform="translate(380, 100)">
        <circle cx="28" cy="28" r="26" fill="#FFFFFF" stroke="#16A34A" strokeWidth="1.5" filter="url(#subtleGlow)" />
        <rect x="25" y="18" width="6" height="20" rx="3" fill="#16A34A" />
        <rect x="18" y="25" width="20" height="6" rx="3" fill="#16A34A" />
      </g>

      {/* 3. Open Book (Education) */}
      <g transform="translate(70, 270)">
        <circle cx="28" cy="28" r="26" fill="#FFFFFF" stroke="#16A34A" strokeWidth="1.5" filter="url(#subtleGlow)" />
        <path
          d="M28 24 C24 21, 18 21, 18 21 V35 C18 35, 24 35, 28 38 C32 35, 38 35, 38 35 V21 C38 21, 32 21, 28 24 Z"
          fill="#166534"
        />
        <line x1="28" y1="24" x2="28" y2="38" stroke="#FFFFFF" strokeWidth="1.5" />
      </g>

      {/* 4. Volunteer Star Badge */}
      <g transform="translate(400, 260)">
        <circle cx="28" cy="28" r="26" fill="#FFFFFF" stroke="#16A34A" strokeWidth="1.5" filter="url(#subtleGlow)" />
        <path
          d="M28 18 L31 25 L38 25 L32 29 L34 36 L28 32 L22 36 L24 29 L18 25 L25 25 Z"
          fill="#22C55E"
        />
      </g>

      {/* Central Support Base - Stylized Cupped Hands */}
      {/* Left Hand */}
      <path
        d="M140 340 C170 330, 210 335, 245 350 C250 352, 255 350, 252 344 C242 320, 215 285, 175 280 C155 277, 135 295, 125 320 C120 332, 128 344, 140 340 Z"
        fill="url(#primaryGreenGrad)"
      />
      {/* Right Hand */}
      <path
        d="M380 340 C350 330, 310 335, 275 350 C270 352, 265 350, 268 344 C278 320, 305 285, 345 280 C365 277, 385 295, 395 320 C400 332, 392 344, 380 340 Z"
        fill="url(#emeraldGrad)"
      />

      {/* Glowing Central Heart */}
      <path
        d="M260 275 C260 275, 205 235, 205 190 C205 160, 228 140, 252 140 C260 140, 268 145, 272 152 C276 145, 284 140, 292 140 C316 140, 339 160, 339 190 C339 235, 284 275, 284 275 L272 285 Z"
        fill="#FFFFFF"
        stroke="#16A34A"
        strokeWidth="3"
        filter="url(#subtleGlow)"
      />

      {/* Inner Heart Layer */}
      <path
        d="M272 260 C272 260, 225 225, 225 190 C225 168, 240 152, 258 152 C265 152, 270 157, 272 162 C274 157, 279 152, 286 152 C304 152, 319 168, 319 190 C319 225, 272 260, 272 260 Z"
        fill="url(#lightGreenGrad)"
      />

      {/* Growing Sprout / Leaf emerging from Heart */}
      <g transform="translate(254, 168)">
        {/* Stem */}
        <path d="M18 36 C18 20, 18 10, 18 0" stroke="#166534" strokeWidth="3" strokeLinecap="round" />
        {/* Left Leaf */}
        <path
          d="M18 16 C8 16, 2 8, 2 0 C10 0, 18 8, 18 16 Z"
          fill="#16A34A"
        />
        {/* Right Leaf */}
        <path
          d="M18 8 C28 8, 34 2, 34 -6 C26 -6, 18 2, 18 8 Z"
          fill="#22C55E"
        />
      </g>

      {/* Floating Accent Sparkles */}
      <circle cx="210" cy="115" r="3.5" fill="#16A34A" opacity="0.7" />
      <circle cx="330" cy="105" r="4" fill="#22C55E" opacity="0.8" />
      <circle cx="160" cy="220" r="3" fill="#16A34A" opacity="0.6" />
      <circle cx="365" cy="210" r="3.5" fill="#166534" opacity="0.7" />
      <circle cx="272" cy="75" r="4.5" fill="#16A34A" opacity="0.9" />

      {/* Subtle Bottom Ground Curve */}
      <ellipse cx="260" cy="380" rx="140" ry="12" fill="#E2FBE8" opacity="0.6" />
    </svg>
  );
};
