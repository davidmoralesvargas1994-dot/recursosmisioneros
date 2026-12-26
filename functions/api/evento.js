// Anonymous usage counter for recursosmisioneros.org (Cloudflare D1, binding DB).
// The page sends {t, v}: t = "idioma" (language of a page view), "seccion" (a homepage
// section that stayed on screen) or "descarga" (a file downloaded). Only daily totals
// per type, value and country are kept: no IP, no cookies, nothing personal.
const TIPOS = new Set(["idioma", "seccion", "descarga", "pagina", "app"]);
const CREAR = "CREATE TABLE IF NOT EXISTS eventos (dia TEXT NOT NULL, tipo TEXT NOT NULL, valor TEXT NOT NULL, pais TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (dia, tipo, valor, pais))";

export async function onRequestPost({ request, env }) {
  if (!env.DB) return new Response(null, { status: 204 });
  let datos;
  try { datos = await request.json(); } catch (e) { return new Response(null, { status: 400 }); }
  const lista = Array.isArray(datos) ? datos.slice(0, 20) : [datos];
  const pais = /^[a-z]{2}$/.test(String(request.cf?.country || "").toLowerCase()) ? request.cf.country.toLowerCase() : "xx";
  const dia = new Date().toISOString().slice(0, 10);
  const filas = [];
  for (const d of lista) {
    const t = String(d && d.t || "");
    const v = String(d && d.v || "").toLowerCase().slice(0, 80);
    if (!TIPOS.has(t) || !/^[a-z0-9._\/ -]{1,80}$/.test(v)) continue;
    filas.push([t, v]);
  }
  if (!filas.length) return new Response(null, { status: 204 });
  try {
    await env.DB.prepare(CREAR).run();
    await env.DB.batch(filas.map(([t, v]) =>
      env.DB.prepare("INSERT INTO eventos (dia, tipo, valor, pais, n) VALUES (?1, ?2, ?3, ?4, 1) ON CONFLICT(dia, tipo, valor, pais) DO UPDATE SET n = n + 1").bind(dia, t, v, pais)));
  } catch (e) { /* never break the page */ }
  return new Response(null, { status: 204 });
}
