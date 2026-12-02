import { NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin-auth";
import { IMAGE_PREFIX, deleteObject, keyFromPublicUrl, publicUrl, putObject } from "@/lib/r2";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024;

const TYPES: Record<string, { ext: string; matches: (b: Uint8Array) => boolean }> = {
  "image/webp": {
    ext: "webp",
    matches: (b) => b.length > 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP",
  },
  "image/jpeg": { ext: "jpg", matches: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/png": { ext: "png", matches: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
};

const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });

export async function POST(request: Request) {
  if (!(await verifyAdmin(request))) return error("Accès refusé", 401);

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_BYTES) return error("Image trop volumineuse (5 Mo max.)", 413);

  const type = TYPES[request.headers.get("content-type")?.split(";")[0].trim() ?? ""];
  if (!type) return error("Format d'image non pris en charge", 415);

  const body = await request.arrayBuffer();
  if (body.byteLength === 0 || body.byteLength > MAX_BYTES) return error("Image vide ou trop volumineuse (5 Mo max.)", 413);
  if (!type.matches(new Uint8Array(body.slice(0, 16)))) return error("Fichier image invalide", 400);

  const key = `${IMAGE_PREFIX}${crypto.randomUUID()}.${type.ext}`;
  try {
    await putObject(key, body, request.headers.get("content-type")!.split(";")[0].trim());
  } catch (err) {
    console.error("[upload] R2 PUT failed:", err);
    return error("Envoi vers le stockage impossible", 502);
  }
  return NextResponse.json({ url: publicUrl(key) });
}

export async function DELETE(request: Request) {
  if (!(await verifyAdmin(request))) return error("Accès refusé", 401);

  const key = keyFromPublicUrl(new URL(request.url).searchParams.get("url") ?? "");
  if (!key) return error("URL d'image invalide", 400);

  try {
    await deleteObject(key);
  } catch {
    return error("Suppression impossible", 502);
  }
  return NextResponse.json({ ok: true });
}
