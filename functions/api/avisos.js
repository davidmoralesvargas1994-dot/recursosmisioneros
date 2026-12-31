// Optional notifications: the app asks for the public key, signs up or leaves, and the
// service worker reads the latest notice when a push arrives.
import { tablas, clave, HOSTS } from "./_avisos.js";
import { json } from "./admin/_auth.js";

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ error: "no-db" }, 503);
  await tablas(env.DB);
  if (new URL(request.url).searchParams.has("ultimo")) return json({ aviso: await env.DB.prepare("SELECT id, es, en, url FROM avisos ORDER BY id DESC LIMIT 1").first() || null });
  return json({ clave: (await clave(env.DB)).pub });
}
export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "no-db" }, 503);
  let d = {}, u; try { d = await request.json(); u = new URL(String(d.endpoint)); } catch (e) { return json({ ok: false }, 400); }
  if (u.protocol !== "https:" || u.port || !HOSTS.test(u.hostname) || u.href.length > 1000) return json({ ok: false }, 400);
  await tablas(env.DB);
  if (d.baja) await env.DB.prepare("DELETE FROM avisos_sus WHERE endpoint = ?1").bind(u.href).run();
  else {
    await env.DB.prepare("INSERT INTO avisos_sus (endpoint, idioma, dia) VALUES (?1, ?2, ?3) ON CONFLICT(endpoint) DO UPDATE SET idioma = ?2").bind(u.href, d.idioma === "en" ? "en" : "es", new Date().toISOString().slice(0, 10)).run();
    if (d.anterior && d.anterior !== u.href) await env.DB.prepare("DELETE FROM avisos_sus WHERE endpoint = ?1").bind(String(d.anterior)).run();
  }
  return json({ ok: true });
}
