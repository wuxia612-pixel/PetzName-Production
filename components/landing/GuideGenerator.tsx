"use client";

import { Generator, type PetType } from "./Generator";
import { NameResults } from "./NameResults";
import { NamingSessionProvider } from "./NamingSession";

/** Generator embedded on name guides, so visitors from search can personalise without leaving the page. */
export function GuideGenerator({ initialPet, initialStyles }: { initialPet: PetType; initialStyles: string[] }) {
  return <NamingSessionProvider resultsId="guide-results">
    <div className="guide-generator">
      <Generator initialPet={initialPet} initialStyles={initialStyles} />
      <div id="guide-results" className="guide-generator__results"><NameResults /></div>
    </div>
  </NamingSessionProvider>;
}
