// Reads the caller's own profile with their ID token. Firestore verifies the token's
// signature, and firestore.rules stops users from changing their own role.
export async function isAdminRequest(req) {
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!token || !projectId) return false;

  let uid;
  try {
    uid = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).sub;
  } catch {
    return false;
  }
  if (typeof uid !== "string" || !uid) return false;

  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${encodeURIComponent(uid)}`,
    { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }
  );
  if (!res.ok) return false;
  return (await res.json()).fields?.role?.stringValue === "admin";
}
