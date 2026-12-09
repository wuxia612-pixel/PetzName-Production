"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { encodeShortlist } from "@/lib/shortlist";
import { shareOrCopy } from "./share";
import { useShortlist } from "./useShortlist";

/** Saved names plus a share link so family and friends can pick a favourite. */
export function ShortlistPanel() {
  const { items, remove, clear } = useShortlist();
  const [forWhom, setForWhom] = useState("");
  const [status, setStatus] = useState("");

  if (!items.length) return <p className="shortlist-hint">Tap <b>Save</b> on the names you like to build a shortlist, then share it so your family can vote for a favourite.</p>;

  async function share() {
    const url = `${window.location.origin}/shortlist#${encodeShortlist(items, forWhom)}`;
    const result = await shareOrCopy({ title: "Help us choose a pet name", text: `Help us choose a name${forWhom.trim() ? ` for ${forWhom.trim()}` : ""}! Which one is your favourite?`, url });
    setStatus(result === "copied" ? "Link copied. Paste it into a message to your family or friends." : result === "shared" ? "Shared. Your link opens the shortlist so everyone can pick a favourite." : "Sharing was cancelled. You can try again anytime.");
  }

  return <section className="shortlist card" aria-labelledby="shortlist-title">
    <div className="shortlist__head"><h3 id="shortlist-title">Your shortlist ({items.length})</h3><Button variant="ghost" type="button" onClick={clear}>Clear</Button></div>
    <ul className="shortlist__names">{items.map((item) => <li key={item.name}><span>{item.name}</span><button type="button" aria-label={`Remove ${item.name} from shortlist`} onClick={() => remove(item.name)}>×</button></li>)}</ul>
    <label className="field shortlist__for"><span className="label-row"><b>Who is the name for?</b><small>Optional</small></span><input className="input" value={forWhom} maxLength={80} onChange={(event) => setForWhom(event.target.value)} placeholder="e.g. our new rescue puppy" /></label>
    <div className="form-actions"><Button type="button" onClick={share}>Share for a family vote</Button></div>
    {status && <p className="status" role="status">{status}</p>}
  </section>;
}
