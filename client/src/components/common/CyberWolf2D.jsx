import React from 'react';

/**
 * Consistent NIGHTBITE Cyber Wolf Mascot (2D vector).
 * Matches the 3D mascot: dark futuristic hoodie, purple/blue neon trim,
 * glowing electric-blue eyes, gaming headset, and playful midnight smirk.
 */
export default function CyberWolf2D({ className = 'w-12 h-12', showHalo = false }) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {showHalo && (
        <div
          className="absolute inset-0 rounded-full blur-2xl opacity-50 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(168,85,247,0.55) 0%, rgba(0,217,255,0.28) 55%, transparent 75%)',
          }}
        />
      )}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative w-full h-full drop-shadow-[0_0_12px_rgba(0,217,255,0.4)]"
        aria-label="NIGHTBITEZZ Wolf Mascot"
      >
        <defs>
          <linearGradient id="wolfHoodie" x1="18" y1="16" x2="102" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1B133A" />
            <stop offset="55%" stopColor="#0E142C" />
            <stop offset="100%" stopColor="#080C1C" />
          </linearGradient>
          <linearGradient id="neonEdge" x1="20" y1="12" x2="100" y2="106" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#00D9FF" />
          </linearGradient>
        </defs>

        {/* Hoodie Outer Cowl */}
        <path
          d="M22 96 C20 62, 26 28, 60 22 C94 28, 100 62, 98 96 L84 108 H36 Z"
          fill="url(#wolfHoodie)"
          stroke="url(#neonEdge)"
          strokeWidth="3"
        />

        {/* Wolf Ears poking above hood */}
        <path d="M31 40 L24 12 L48 28 Z" fill="#131936" stroke="#A855F7" strokeWidth="2.5" />
        <path d="M32 34 L28 19 L43 29 Z" fill="#A855F7" fillOpacity="0.6" />

        <path d="M89 40 L96 12 L72 28 Z" fill="#131936" stroke="#00D9FF" strokeWidth="2.5" />
        <path d="M88 34 L92 19 L77 29 Z" fill="#00D9FF" fillOpacity="0.6" />

        {/* Gaming Headset Side Cups */}
        <rect x="17" y="48" width="9" height="22" rx="4" fill="#101426" stroke="#A855F7" strokeWidth="2" />
        <rect x="94" y="48" width="9" height="22" rx="4" fill="#101426" stroke="#00D9FF" strokeWidth="2" />

        {/* Wolf Face Mask */}
        <path
          d="M34 52 L44 35 H76 L86 52 L77 78 L60 89 L43 78 Z"
          fill="#0B1020"
          stroke="#A855F7"
          strokeOpacity="0.7"
          strokeWidth="2"
        />

        {/* Glowing Cyber Eyes */}
        <polygon points="41,53 53,56 49,62 39,58" fill="#00D9FF" />
        <polygon points="79,53 67,56 71,62 81,58" fill="#00D9FF" />

        {/* Snout Bridge & Nose */}
        <path d="M55 69 H65 L60 75 Z" fill="#A855F7" />
        {/* Mischievous Smirk */}
        <path
          d="M49 78 Q60 85 72 76"
          stroke="#00D9FF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Hoodie Drawstrings */}
        <path d="M47 92 V108" stroke="#A855F7" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M73 92 V108" stroke="#00D9FF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
