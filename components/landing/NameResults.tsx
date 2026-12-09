"use client";

import { Button } from "@/components/ui/Button";
import { useNamingSession, type GeneratedName } from "./NamingSession";
import { ResultCard } from "./ResultCard";
import { ShortlistPanel } from "./ShortlistPanel";

/** Streamed results with feedback, the next-round control, and the shortlist. */
export function NameResults({ examples = [] }: { examples?: GeneratedName[] }) {
  const { results, loading, status, error, round, reactions, react, nextRound, canContinue } = useNamingSession();
  const showingExamples = round === 0 && !loading && results.length === 0;
  const list = showingExamples ? examples : results;
  const liked = Object.values(reactions).filter((value) => value === "like").length;
  const disliked = Object.values(reactions).filter((value) => value === "dislike").length;
  const pending = loading ? Math.max(0, 6 - results.length) : 0;

  return <>
    {(loading || error) && <p className={`status results-status${error && !loading ? " results-status--error" : ""}`} role="status" aria-live="polite">{loading ? status : error}</p>}
    {list.length > 0 || pending > 0 ? <div className="result-grid" aria-busy={loading}>
      {list.map((result) => showingExamples
        ? <ResultCard key={result.name} result={result} />
        : <ResultCard key={result.name} result={result} reaction={reactions[result.name] ?? null} onReact={(reaction) => react(result.name, reaction)} />)}
      {Array.from({ length: pending }, (_, index) => <div className="card result-card result-card--pending" key={`pending-${index}`} aria-hidden="true"><span /><span /><span /></div>)}
    </div> : null}
    {round > 0 && <div className="next-round card">
      <div>
        <strong>Round {round} done. Want another six?</strong>
        <p>{liked || disliked ? `We'll lean toward the ${liked} you liked and away from the ${disliked} you didn't, and never repeat a name you've seen.` : "Tap 👍 or 👎 on a few names first so the next round knows your taste. We never repeat a name you've already seen."}</p>
      </div>
      <Button type="button" disabled={!canContinue} onClick={() => void nextRound()}>{loading ? "Generating..." : "Next round"}</Button>
    </div>}
    <ShortlistPanel />
  </>;
}
