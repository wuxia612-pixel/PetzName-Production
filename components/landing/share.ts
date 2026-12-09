"use client";

/** Uses the native share sheet where available, otherwise copies to the clipboard. */
export async function shareOrCopy({ title, text, url }: { title: string; text: string; url?: string }): Promise<"shared" | "copied" | "failed"> {
  try {
    if (navigator.share) { await navigator.share({ title, text, url }); return "shared"; }
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return "failed";
  }
  try { await navigator.clipboard.writeText(url ? `${text} ${url}` : text); return "copied"; } catch { return "failed"; }
}
