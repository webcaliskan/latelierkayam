import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "L'Atelier Kayam, bijoux et accessoires faits main dans la Loire";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";

export default async function OpenGraphImage() {
  const logo = await readFile(join(process.cwd(), "public/logo.jpeg"));
  const logoUrl = `data:image/jpeg;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 72,
          padding: "64px 78px",
          background: "#fbf6f2",
          color: "#2b1d1d",
          border: "18px solid #e8d8cc",
        }}
      >
        <img
          src={logoUrl}
          alt=""
          width="360"
          height="360"
          style={{ objectFit: "cover", borderRadius: 180, border: "8px solid #ffffff" }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 24, flex: 1 }}>
          <div style={{ color: "#7d5a2a", fontSize: 22, letterSpacing: 5, textTransform: "uppercase" }}>
            Bijoux &amp; accessoires faits main
          </div>
          <div style={{ fontFamily: "Georgia, serif", fontSize: 66, lineHeight: 1.05 }}>
            L&apos;Atelier Kayam
          </div>
          <div style={{ color: "#6a5650", fontSize: 30, lineHeight: 1.35 }}>
            Des pièces uniques, créées à la main dans la Loire.
          </div>
          <div style={{ color: "#7d5a2a", fontSize: 20, letterSpacing: 3, textTransform: "uppercase" }}>
            Andrézieux-Bouthéon · Loire
          </div>
        </div>
      </div>
    ),
    size,
  );
}
