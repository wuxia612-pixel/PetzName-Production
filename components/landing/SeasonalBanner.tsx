"use client";

import { useEffect, useState } from "react";
import { isFestiveSeason } from "@/lib/generator-options";

/** Holiday entry point, shown only from 1 December to 6 January in the visitor's local time. */
export function SeasonalBanner() {
  const [visible, setVisible] = useState(false);
  useEffect(() => setVisible(isFestiveSeason(new Date())), []);
  if (!visible) return null;

  return <aside className="seasonal-banner" aria-label="Holiday name ideas">
    <span aria-hidden="true">✦</span>
    <p><strong>New pet for the holidays?</strong> Try the <a href="#generator">Festive style</a> or browse <a href="/christmas-pet-names">Christmas</a> and <a href="/winter-pet-names">winter</a> name guides.</p>
  </aside>;
}
