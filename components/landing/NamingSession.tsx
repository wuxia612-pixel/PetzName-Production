"use client";

import type { PetTraits } from "@/lib/generator-options";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export type PetType = "dog" | "cat" | "other";
export type GeneratedName = { name: string; meaning: string; pronunciation?: string; nicknames?: string[] };
export type Reaction = "like" | "dislike";
export type NamingRequest = { petType: PetType; gender: string; styles: string[]; litter: boolean; story: string; traits?: PetTraits };

type StreamEvent =
  | { type: "status"; message: string }
  | ({ type: "name" } & GeneratedName)
  | { type: "done"; count: number }
  | { type: "error"; error: string };

type NamingSessionValue = {
  results: GeneratedName[];
  loading: boolean;
  status: string;
  /** Last failure message, shown next to the results. Cleared when a new round starts. */
  error: string | null;
  round: number;
  reactions: Record<string, Reaction>;
  react: (name: string, reaction: Reaction | null) => void;
  generate: (request: NamingRequest) => Promise<void>;
  nextRound: () => Promise<void>;
  canContinue: boolean;
  verificationGranted: boolean;
  setTurnstileToken: (token: string | null) => void;
  turnstileResetSignal: number;
  resultsId: string;
};

const NamingSessionContext = createContext<NamingSessionValue | null>(null);
const requiresVerification = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
const MAX_EXCLUDED = 60;

/**
 * Holds one naming session: streamed results, like/dislike feedback, every name
 * already shown (so later rounds never repeat), and Turnstile verification state.
 */
export function NamingSessionProvider({ children, resultsId = "results" }: { children: ReactNode; resultsId?: string }) {
  const [results, setResults] = useState<GeneratedName[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("Add any detail you like, or leave this blank to begin.");
  const [error, setError] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [reactions, setReactions] = useState<Record<string, Reaction>>({});
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [verificationGranted, setVerificationGranted] = useState(false);
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);
  const shown = useRef<string[]>([]);
  const lastRequest = useRef<NamingRequest | null>(null);

  useEffect(() => {
    setVerificationGranted(document.cookie.split("; ").some((cookie) => cookie === "pn_verified_ui=1"));
  }, []);

  const react = useCallback((name: string, reaction: Reaction | null) => {
    setReactions((current) => {
      const next = { ...current };
      if (reaction) next[name] = reaction; else delete next[name];
      return next;
    });
  }, []);

  const generate = useCallback(async (request: NamingRequest) => {
    if (loading) return;
    if (requiresVerification && !turnstileToken && !verificationGranted) {
      setStatus("Please complete the quick security check before generating names.");
      document.getElementById("generator")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    lastRequest.current = request;
    const liked = Object.keys(reactions).filter((name) => reactions[name] === "like");
    const disliked = Object.keys(reactions).filter((name) => reactions[name] === "dislike");
    const previous = results;
    setLoading(true);
    setError(null);
    setResults([]);
    setStatus("Reading your pet's profile...");
    let received = 0;

    try {
      const response = await fetch("/api/generate-names", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...request, liked, disliked, exclude: shown.current.slice(-MAX_EXCLUDED), turnstileToken }),
      });
      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => ({})) as { error?: string };
        if (response.status === 403) { setVerificationGranted(false); setTurnstileResetSignal((signal) => signal + 1); }
        throw new Error(data.error || "We couldn't generate names this time. Please try again.");
      }
      setTurnstileToken(null);
      setVerificationGranted(true);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      const handle = (line: string) => {
        if (!line.trim()) return;
        const event = JSON.parse(line) as StreamEvent;
        if (event.type === "status") setStatus(event.message);
        else if (event.type === "error") throw new Error(event.error);
        else if (event.type === "name") {
          const { type: _type, ...item } = event;
          received += 1;
          shown.current.push(item.name);
          setResults((current) => [...current, item]);
          if (received === 1) window.setTimeout(() => document.getElementById(resultsId)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
        }
      };
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        lines.forEach(handle);
      }
      handle(buffer);
      if (!received) throw new Error("We couldn't generate names this time. Please try again.");
      setRound((value) => value + 1);
      setStatus(`${received} name ideas are ready. Rate them to steer the next round.`);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "We couldn't generate names this time. Please try again.";
      setStatus(message);
      setError(message);
      // Keep the last good round visible instead of an empty grid.
      if (!received) setResults(previous);
    } finally {
      setLoading(false);
      setTurnstileResetSignal((signal) => signal + 1);
    }
  }, [loading, reactions, results, resultsId, turnstileToken, verificationGranted]);

  const nextRound = useCallback(async () => {
    if (lastRequest.current) await generate(lastRequest.current);
  }, [generate]);

  const value = useMemo<NamingSessionValue>(() => ({
    results, loading, status, error, round, reactions, react, generate, nextRound,
    canContinue: round > 0 && !loading,
    verificationGranted, setTurnstileToken, turnstileResetSignal, resultsId,
  }), [results, loading, status, error, round, reactions, react, generate, nextRound, verificationGranted, turnstileResetSignal, resultsId]);

  return <NamingSessionContext.Provider value={value}>{children}</NamingSessionContext.Provider>;
}

export function useNamingSession() {
  const value = useContext(NamingSessionContext);
  if (!value) throw new Error("useNamingSession must be used inside NamingSessionProvider");
  return value;
}
