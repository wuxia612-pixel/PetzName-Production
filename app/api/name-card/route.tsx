import { ImageResponse } from "next/og";

const WIDTH = 1000;
const HEIGHT = 1500; // 2:3, the portrait ratio Pinterest and Instagram stories favour.

function param(url: URL, key: string, max: number) {
  return (url.searchParams.get(key) || "").replace(/\s+/g, " ").trim().slice(0, max);
}

/** Shareable portrait card for one generated name: /api/name-card?name=Milo&meaning=... */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const name = param(url, "name", 60);
  const meaning = param(url, "meaning", 220);
  if (!name) return new Response("Missing name", { status: 400 });

  const nameSize = name.length > 16 ? 92 : name.length > 10 ? 120 : 156;
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "96px 88px", background: "linear-gradient(160deg, #ffe9b8 0%, #fff6df 55%, #dff2fa 100%)", color: "#123653" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 34, letterSpacing: 6, color: "#518ca8" }}>
        <div style={{ width: 54, height: 54, borderRadius: 27, background: "#f4a338", display: "flex" }} />
        PETZNAME
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 30, letterSpacing: 4, color: "#9a8a6b" }}>MEET</div>
        <div style={{ fontSize: nameSize, lineHeight: 1.02, fontWeight: 800, marginTop: 18 }}>{name}</div>
        {meaning && <div style={{ fontSize: 40, lineHeight: 1.45, marginTop: 44, color: "#244b63" }}>{meaning}</div>}
      </div>
      <div style={{ fontSize: 30, color: "#518ca8" }}>Find a name with meaning at petzname.com</div>
    </div>,
    { width: WIDTH, height: HEIGHT, headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, immutable", "X-Content-Type-Options": "nosniff" } },
  );
}
