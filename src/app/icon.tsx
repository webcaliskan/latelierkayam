import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";
export const runtime = "nodejs";

export default async function Icon() {
  const logo = await readFile(join(process.cwd(), "public/logo.jpeg"));
  const logoUrl = `data:image/jpeg;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", overflow: "hidden", borderRadius: 16 }}>
      <img src={logoUrl} alt="" width="64" height="64" style={{ objectFit: "cover" }} />
    </div>,
    size,
  );
}
