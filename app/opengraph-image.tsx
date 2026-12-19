import { ImageResponse } from "next/og";
import { getContent } from "@/lib/store";

/** Auto-generated 1200×630 social preview (also used for Twitter/X via twitter-image.tsx). */
export const alt = "Portfolio preview";
export const revalidate = 600;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const c = await getContent();
  const site = c.profile;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#140E0B", padding: 72, color: "#F3EBE0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 88, height: 88, borderRadius: 26, background: "#E8955A", color: "#1C1310", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, fontWeight: 800 }}>
            {site.initials}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 34, fontWeight: 800 }}>{site.name}</div>
            <div style={{ fontSize: 24, color: "#B8A999" }}>{`${site.title}, ${site.location}`}</div>
          </div>
        </div>
        <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.08, letterSpacing: -2, maxWidth: 980 }}>{site.headline}</div>
        <div style={{ display: "flex", gap: 14 }}>
          {site.rotatingRoles.map((r) => (
            <div key={r} style={{ border: "2px solid #3a2c24", color: "#F3EBE0", borderRadius: 999, padding: "12px 26px", fontSize: 24 }}>{r}</div>
          ))}
          <div style={{ background: "#E8955A", color: "#1C1310", borderRadius: 999, padding: "12px 26px", fontSize: 24, fontWeight: 700 }}>Open to work</div>
        </div>
      </div>
    ),
    size,
  );
}
