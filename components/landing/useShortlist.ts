"use client";

import { useCallback, useSyncExternalStore } from "react";
import { SHORTLIST_LIMIT, sanitizeShortlist, type ShortlistItem } from "@/lib/shortlist";

const STORAGE_KEY = "petzname:shortlist";
const EMPTY: ShortlistItem[] = [];
const listeners = new Set<() => void>();
let cache: ShortlistItem[] | null = null;

function read(): ShortlistItem[] {
  if (cache) return cache;
  try { cache = sanitizeShortlist(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")); } catch { cache = []; }
  return cache;
}

function write(items: ShortlistItem[]) {
  cache = sanitizeShortlist(items);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cache)); } catch { /* storage may be unavailable; keep in memory */ }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => { if (event.key === STORAGE_KEY) { cache = null; listener(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage); };
}

/** Saved name ideas, kept only in this browser's localStorage and synced across tabs. */
export function useShortlist() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  const has = useCallback((name: string) => items.some((item) => item.name.toLowerCase() === name.toLowerCase()), [items]);
  const toggle = useCallback((item: ShortlistItem) => {
    const current = read();
    const exists = current.some((saved) => saved.name.toLowerCase() === item.name.toLowerCase());
    if (exists) write(current.filter((saved) => saved.name.toLowerCase() !== item.name.toLowerCase()));
    else if (current.length < SHORTLIST_LIMIT) write([...current, item]);
  }, []);
  const remove = useCallback((name: string) => write(read().filter((item) => item.name !== name)), []);
  const clear = useCallback(() => write([]), []);
  return { items, has, toggle, remove, clear, isFull: items.length >= SHORTLIST_LIMIT };
}
