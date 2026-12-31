// Owner only: write a notice and send it, in small groups, to the phones that turned notifications on.
import { isAdmin, configured, json } from "./_auth.js";
import { tablas, firmador, HOSTS } from "../_avisos.js";
const GRUPO = 30;
async function guardia(request, env) {
  if (!configured(env) || !env.DB) return json({ error: "no-config" }, 503);
  if (!(await isAdmin(request, env))) return json({ error: "auth" }, 401);
  await tablas(env.DB); return null;
}
export async function onRequestGet({ request, env }) {
  const no = await guardia(request, env); if (no) return no;
  const s = (await env.DB.prepare("SELECT idioma, COUNT(*) AS n FROM avisos_sus GROUP BY idioma").all()).results;
  return json({ activos: s.reduce((a, r) => a + r.n, 0), por_idioma: s, avisos: (await env.DB.prepare("SELECT id, es, en, url, ts, enviados FROM avisos ORDER BY id DESC LIMIT 10").all()).results });
}
export async function onRequestPost({ request, env }) {
  const no = await guardia(request, env); if (no) return no;
  let d = {}; try { d = await request.json(); } catch (e) {}
  if (!d.enviar) {   // step 1: save the notice
    const es = String(d.es || "").trim().slice(0, 160), en = String(d.en || "").trim().slice(0, 160) || es, url = String(d.url || "/").trim();
    if (es.length < 4 || !/^\/(?!\/)[^\s\\]{0,300}$/.test(url)) return json({ ok: false, error: "datos" }, 400);
    const r = await env.DB.prepare("INSERT INTO avisos (es, en, url, ts) VALUES (?1, ?2, ?3, ?4)").bind(es, en, url, new Date().toISOString()).run();
    return json({ ok: true, id: r.meta.last_row_id });
  }
  // step 2: send it, one group per request
  const id = Number(d.enviar) || 0, desde = Number(d.desde) || 0, ult = await env.DB.prepare("SELECT MAX(id) AS id FROM avisos").first();
  if (!ult || ult.id !== id) return json({ ok: false, error: "antiguo" }, 400);
  const filas = (await env.DB.prepare("SELECT id, endpoint FROM avisos_sus WHERE id > ?1 ORDER BY id LIMIT ?2").bind(desde, GRUPO).all()).results;
  const firma = await firmador(env.DB); let bien = 0, mal = 0; const borrar = [];
  await Promise.all(filas.map(async (f) => {
    try {
      const u = new URL(f.endpoint); if (!HOSTS.test(u.hostname)) { borrar.push(f.id); return; }
      const r = await fetch(u.href, { method: "POST", headers: { Authorization: await firma(u.origin), TTL: "259200", Urgency: "normal", Topic: "rm-material-nuevo", "Content-Length": "0" } });
      if (r.ok) bien++; else { mal++; if (r.status === 404 || r.status === 410) borrar.push(f.id); else console.log("push", u.hostname, r.status); }
    } catch (e) { mal++; }
  }));
  const s = borrar.map((i) => env.DB.prepare("DELETE FROM avisos_sus WHERE id = ?1").bind(i));
  s.push(env.DB.prepare("UPDATE avisos SET enviados = enviados + ?1 WHERE id = ?2").bind(bien, id)); await env.DB.batch(s);
  return json({ ok: true, bien, mal, borrados: borrar.length, siguiente: filas.length === GRUPO ? filas[filas.length - 1].id : null });
}
