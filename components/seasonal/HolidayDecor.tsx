"use client";

import { useEffect, useState } from "react";
import { isFestiveSeason } from "@/lib/generator-options";

const FLAKES = Array.from({ length: 18 }, (_, index) => ({
  left: (index * 53) % 100,
  size: 10 + ((index * 7) % 12),
  duration: 11 + ((index * 5) % 9),
  delay: -((index * 13) % 17),
  drift: ((index % 5) - 2) * 14,
}));

/**
 * Christmas decorations: lights under the navigation, a hat on the logo, and light
 * snow over the first screen. Shown 1 December to 6 January (Twelfth Night, the
 * traditional day to take decorations down) in the visitor's local time, then
 * removed automatically. Snow is skipped for visitors who prefer reduced motion.
 */
export function HolidayDecor() {
  const [active, setActive] = useState(false);
  const [snow, setSnow] = useState(false);

  useEffect(() => {
    if (!isFestiveSeason(new Date())) return;
    const root = document.documentElement;
    root.classList.add("holiday");
    setActive(true);
    setSnow(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    return () => root.classList.remove("holiday");
  }, []);

  if (!active || !snow) return null;
  return <div className="holiday-snow" aria-hidden="true">
    {FLAKES.map((flake, index) => <span key={index} style={{ "--flake-left": `${flake.left}%`, "--flake-size": `${flake.size}px`, "--flake-duration": `${flake.duration}s`, "--flake-delay": `${flake.delay}s`, "--flake-drift": `${flake.drift}px` } as React.CSSProperties}>❄</span>)}
  </div>;
}
