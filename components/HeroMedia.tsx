"use client";

import { useState } from "react";

/** The next card stays inert. Its photograph and interactive credit appear together
 * after promotion. Until then use the same place setting as a missing photo. */
export default function HeroMedia({ name, logoSrc }: { name: string; logoSrc?: string | null }) {
  const [failedLogo, setFailedLogo] = useState<string>();
  if (logoSrc && failedLogo !== logoSrc) {
    return (
      <div className="profile-photo-absent">
        <span className="profile-photo-logo">
          {/* eslint-disable-next-line @next/next/no-img-element -- direct provider logo, never proxied. */}
          <img src={logoSrc} alt={`${name} logo`} referrerPolicy="no-referrer" draggable={false}
            onError={() => setFailedLogo(logoSrc)} />
        </span>
      </div>
    );
  }
  return <PlaceSetting />;
}

export function PlaceSetting({ unavailable = false }: { unavailable?: boolean }) {
  return (
    <div className="swipe-setting">
      <svg viewBox="0 0 200 140" fill="none" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="100" cy="70" r="65" fill="var(--color-editorial-surface)" />
        <circle cx="100" cy="70" r="59" strokeWidth="1" />
        <circle cx="100" cy="70" r="47" />
        <path d="M8 25v22q0 7 7 8v58a2 2 0 0 0 4 0V55q7-1 7-8V25m-12 0v21m6-21v21M186 25q-12 7-12 42l8 3v43a2 2 0 0 0 4 0Z" />
        <text x="98" y="81" textAnchor="middle" stroke="none" fill="currentColor">
          F<tspan fill="var(--color-editorial-action)">S</tspan>
        </text>
      </svg>
      {unavailable && <span>Photo unavailable</span>}
    </div>
  );
}
