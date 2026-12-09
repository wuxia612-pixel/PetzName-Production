"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { nameCardUrl } from "@/lib/shortlist";
import type { GeneratedName, Reaction } from "./NamingSession";
import { useShortlist } from "./useShortlist";

type ResultCardProps = {
  result: GeneratedName;
  /** When provided, shows "more like this / not my style" feedback for the next round. */
  reaction?: Reaction | null;
  onReact?: (reaction: Reaction | null) => void;
};

export function ResultCard({ result, reaction, onReact }: ResultCardProps) {
  const [copied, setCopied] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const shortlist = useShortlist();
  const saved = shortlist.has(result.name);
  const slug = result.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "pet-name";
  useEffect(() => setCanSpeak("speechSynthesis" in window), []);

  function speak() {
    const utterance = new SpeechSynthesisUtterance(result.name);
    utterance.lang = "en-US";
    utterance.rate = 0.85;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  return <Card className={`result-card${reaction ? ` is-${reaction}d` : ""}`}>
    <div>
      <strong>{result.name}</strong>
      {(result.pronunciation || result.nicknames?.length) && <p className="result-meta">
        {result.pronunciation && <span>Say it: {result.pronunciation}</span>}
        {result.nicknames?.length ? <span>Nicknames: {result.nicknames.join(", ")}</span> : null}
      </p>}
      <p>{result.meaning}</p>
    </div>
    {onReact && <div className="result-feedback" role="group" aria-label={`Feedback on ${result.name}`}>
      <Button type="button" variant={reaction === "like" ? "primary" : "ghost"} aria-pressed={reaction === "like"} onClick={() => onReact(reaction === "like" ? null : "like")}>👍 More like this</Button>
      <Button type="button" variant={reaction === "dislike" ? "primary" : "ghost"} aria-pressed={reaction === "dislike"} onClick={() => onReact(reaction === "dislike" ? null : "dislike")}>👎 Not my style</Button>
    </div>}
    <div className="result-actions">
      <Button variant={saved ? "primary" : "secondary"} aria-pressed={saved} disabled={!saved && shortlist.isFull} onClick={() => shortlist.toggle({ name: result.name, meaning: result.meaning })}>{saved ? "♥ Saved" : "♡ Save"}</Button>
      {canSpeak && <Button type="button" variant="ghost" onClick={speak} aria-label={`Hear how ${result.name} sounds`}>🔊 Listen</Button>}
      <Button variant="ghost" onClick={async () => { await navigator.clipboard?.writeText(result.name); setCopied(true); setTimeout(() => setCopied(false), 1100); }}>{copied ? "Copied" : "Copy"}</Button>
      <a className="button button--ghost" href={nameCardUrl(result)} download={`${slug}-petzname.png`}>Name card</a>
    </div>
  </Card>;
}
