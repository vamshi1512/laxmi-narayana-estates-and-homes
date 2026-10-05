import { createHmac, timingSafeEqual } from "node:crypto";
const configured = () =>
  Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
export function localEnabled() {
  return (
    !configured() &&
    !process.env.VERCEL &&
    Boolean(
      process.env.LOCAL_ADMIN_EMAIL &&
      process.env.LOCAL_ADMIN_PASSWORD &&
      process.env.LOCAL_SESSION_SECRET?.length &&
      process.env.LOCAL_SESSION_SECRET.length >= 32,
    )
  );
}
export function signLocal(email: string) {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + 8 * 60 * 60 * 1000 }),
  ).toString("base64url");
  return (
    payload +
    "." +
    createHmac("sha256", process.env.LOCAL_SESSION_SECRET!)
      .update(payload)
      .digest("base64url")
  );
}
export function verifyLocal(token: string) {
  if (!localEnabled()) return false;
  try {
    const [payload, sig] = token.split(".");
    const expected = createHmac("sha256", process.env.LOCAL_SESSION_SECRET!)
      .update(payload)
      .digest("base64url");
    if (
      !sig ||
      sig.length !== expected.length ||
      !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
    )
      return false;
    const v = JSON.parse(Buffer.from(payload, "base64url").toString());
    return v.email === process.env.LOCAL_ADMIN_EMAIL && v.exp > Date.now();
  } catch {
    return false;
  }
}
