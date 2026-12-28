// Shared helpers for the admin area. Credentials live only in Cloudflare environment
// variables (ADMIN_EMAIL, ADMIN_PASSWORD, SESSION_SECRET), never in the code.
const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function hmac(secret, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}
export async function sameText(a, b) {   // constant-time comparison through hashes
  const [x, y] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(String(a))), crypto.subtle.digest("SHA-256", enc.encode(String(b)))]);
  const p = new Uint8Array(x), q = new Uint8Array(y); let d = 0;
  for (let i = 0; i < p.length; i++) d |= p[i] ^ q[i];
  return d === 0;
}
export function configured(env) { return !!(env.ADMIN_EMAIL && env.ADMIN_PASSWORD && env.SESSION_SECRET && String(env.SESSION_SECRET).length >= 24); }
export async function makeToken(env, days = 7) {
  const exp = Date.now() + days * 864e5;
  return exp + "." + (await hmac(env.SESSION_SECRET, "rm-admin." + exp));
}
export async function isAdmin(request, env) {
  if (!configured(env)) return false;
  const m = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)rm_admin=([0-9]+)\.([A-Za-z0-9_-]+)/);
  if (!m || Number(m[1]) < Date.now()) return false;
  return sameText(m[2], await hmac(env.SESSION_SECRET, "rm-admin." + m[1]));
}
export const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra } });
