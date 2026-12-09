import { ImageResponse } from "next/og";
import { getSeoPage, nameCount, seoPages } from "@/lib/seo-pages";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "PetzName name guide";

export function generateStaticParams() { return seoPages.map(({ slug }) => ({ slug })); }

/** Per-guide social preview: guide label plus a few of its names. */
export default async function GuideOpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const page = getSeoPage((await params).slug);
  const label = page?.label ?? "Pet name ideas";
  const sample = page ? page.groups.map((group) => group.names[0].name).concat(page.groups[0].names.slice(1, 3).map((idea) => idea.name)).slice(0, 5) : [];
  const count = page ? nameCount(page) : 0;

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 82px", background: "linear-gradient(135deg, #ffe9b8, #dff2fa)", color: "#123653" }}>
      <div style={{ fontSize: 30, letterSpacing: 5, color: "#518ca8" }}>PETZNAME NAME GUIDE</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 84, lineHeight: 1.04, fontWeight: 800 }}>{label}</div>
        {count > 0 && <div style={{ fontSize: 32, marginTop: 18, color: "#244b63" }}>{`${count} hand-picked ideas, each with its meaning`}</div>}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
        {sample.map((name) => <div key={name} style={{ display: "flex", padding: "10px 26px", borderRadius: 999, background: "#fffdf5", border: "3px solid #ead7ad", fontSize: 32 }}>{name}</div>)}
      </div>
    </div>,
    size,
  );
}
