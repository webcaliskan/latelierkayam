import { DB_ROOT } from "./site";

// Verifies a Firebase ID token and the /admins entry using only REST calls (no admin SDK or service account).
export async function verifyAdmin(request: Request): Promise<string | null> {
  const idToken = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const dbUrl = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL;
  if (!idToken || !apiKey || !dbUrl) return null;

  try {
    const lookup = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
      cache: "no-store",
    });
    if (!lookup.ok) return null;
    const uid = ((await lookup.json()) as { users?: { localId?: string }[] }).users?.[0]?.localId;
    if (!uid || !/^[A-Za-z0-9]+$/.test(uid)) return null;

    // The RTDB rules only let a user read their own /admins entry, which doubles as the admin check.
    const admin = await fetch(`${dbUrl}/${DB_ROOT}/admins/${uid}.json?auth=${encodeURIComponent(idToken)}`, {
      cache: "no-store",
    });
    if (!admin.ok) return null;
    return (await admin.json()) === true ? uid : null;
  } catch {
    return null;
  }
}
