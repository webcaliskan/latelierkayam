import { AwsClient } from "aws4fetch";

export const R2_PUBLIC_URL = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "").replace(/\/$/, "");
export const IMAGE_PREFIX = "products/";

function objectUrl(key: string): string {
  const { R2_ACCOUNT_ID, R2_BUCKET } = process.env;
  if (!R2_ACCOUNT_ID || !R2_BUCKET) throw new Error("R2 non configuré");
  return `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}/${key}`;
}

function getClient(): AwsClient {
  const { R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
  if (!R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) throw new Error("R2 non configuré");
  return new AwsClient({
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
    service: "s3",
    region: "auto",
  });
}

export async function putObject(key: string, body: ArrayBuffer, contentType: string) {
  const bytes = new Uint8Array(body);
  const signed = await getClient().sign(objectUrl(key), {
    method: "PUT",
    body: bytes,
    headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=31536000, immutable" },
  });
  // Sending the body ourselves keeps Content-Length; a streamed body gets HTTP 411 from R2.
  const res = await fetch(signed.url, { method: "PUT", headers: signed.headers, body: bytes, cache: "no-store" });
  if (!res.ok) throw new Error(`R2 PUT ${res.status}`);
}

export async function deleteObject(key: string) {
  const res = await getClient().fetch(objectUrl(key), { method: "DELETE" });
  if (!res.ok && res.status !== 404) throw new Error(`R2 DELETE ${res.status}`);
}

export function publicUrl(key: string): string {
  return `${R2_PUBLIC_URL}/${key}`;
}

// Returns the object key for one of our own image URLs, otherwise null.
export function keyFromPublicUrl(url: string): string | null {
  if (!R2_PUBLIC_URL || !url.startsWith(`${R2_PUBLIC_URL}/${IMAGE_PREFIX}`)) return null;
  const key = url.slice(R2_PUBLIC_URL.length + 1);
  return /^products\/[0-9a-f-]{36}\.(webp|jpg|png)$/.test(key) ? key : null;
}
