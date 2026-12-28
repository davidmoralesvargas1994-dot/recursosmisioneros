import { configured, sameText, makeToken, json } from "./_auth.js";
export async function onRequestPost({ request, env }) {
  if (!configured(env)) return json({ ok: false, error: "no-config" }, 503);
  let d = {}; try { d = await request.json(); } catch (e) {}
  const okMail = await sameText(String(d.email || "").trim().toLowerCase(), String(env.ADMIN_EMAIL).trim().toLowerCase());
  const okPass = await sameText(String(d.password || ""), String(env.ADMIN_PASSWORD));
  if (!(okMail && okPass)) { await new Promise((r) => setTimeout(r, 1200)); return json({ ok: false }, 401); }
  const t = await makeToken(env);
  return json({ ok: true }, 200, { "Set-Cookie": `rm_admin=${t}; Path=/; Max-Age=604800; HttpOnly; Secure; SameSite=Strict` });
}
