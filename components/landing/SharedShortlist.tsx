"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { decodeShortlist, type ShortlistItem } from "@/lib/shortlist";
import { shareOrCopy } from "./share";

/** Read-only view of a shortlist shared via the URL fragment. */
export function SharedShortlist() {
  const [data, setData] = useState<{ title?: string; items: ShortlistItem[] } | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const load = () => setData(decodeShortlist(window.location.hash));
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);

  if (!data) return <p className="lead">Loading the shortlist...</p>;
  if (!data.items.length) return <>
    <p className="eyebrow">SHARED SHORTLIST</p>
    <h1>This shortlist link is empty or incomplete.</h1>
    <p className="lead">Ask the sender to share the link again, or create your own list of name ideas.</p>
    <a className="button button--primary shortlist-cta" href="/#generator">Generate pet names</a>
  </>;

  async function sendPick() {
    if (!pick) return;
    const result = await shareOrCopy({ title: "My pet name pick", text: `My favourite name${data?.title ? ` for ${data.title}` : ""} is ${pick}! 🐾`, url: window.location.href });
    setStatus(result === "copied" ? "Copied. Paste it into your reply to the person who sent the list." : result === "shared" ? "Sent. Thanks for helping choose!" : "Sharing was cancelled. Try again anytime.");
  }

  return <>
    <p className="eyebrow">SHARED SHORTLIST</p>
    <h1>Help choose a name{data.title ? ` for ${data.title}` : ""}.</h1>
    <p className="lead">Read the meanings, tap your favourite, then send your pick back.</p>
    <div className="result-grid shortlist-grid">
      {data.items.map((item) => <Card key={item.name} className={`result-card${pick === item.name ? " is-picked" : ""}`}>
        <div><strong>{item.name}</strong>{item.meaning && <p>{item.meaning}</p>}</div>
        <Button variant={pick === item.name ? "primary" : "secondary"} aria-pressed={pick === item.name} onClick={() => setPick(item.name)}>{pick === item.name ? "♥ My favourite" : "Pick this one"}</Button>
      </Card>)}
    </div>
    <div className="form-actions shortlist-cta"><Button type="button" disabled={!pick} onClick={sendPick}>{pick ? `Send my pick: ${pick}` : "Pick a favourite first"}</Button><a className="button button--secondary" href="/#generator">Generate your own names</a></div>
    {status && <p className="status" role="status">{status}</p>}
  </>;
}
