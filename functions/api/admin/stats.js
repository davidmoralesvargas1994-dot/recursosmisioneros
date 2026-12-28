// Detailed, anonymous statistics for the site owner (admin session required).
import { isAdmin, configured, json } from "./_auth.js";
export async function onRequestGet({ request, env }) {
  if (!configured(env)) return json({ error: "no-config" }, 503);
  if (!(await isAdmin(request, env))) return json({ error: "auth" }, 401);
  const q = async (sql, ...b) => { try { return (await env.DB.prepare(sql).bind(...b).all()).results; } catch (e) { return []; } };
  const url = new URL(request.url);
  const dias = Math.min(365, Math.max(1, Number(url.searchParams.get("dias")) || 30));
  const desde = new Date(Date.now() - (dias - 1) * 864e5).toISOString().slice(0, 10);
  const hoy = new Date().toISOString().slice(0, 10);
  const [inicio] = await q("SELECT MIN(dia) AS d FROM eventos");
  const out = {
    ahora: new Date().toISOString(), hoy, desde, dias, datos_desde: inicio && inicio.d,
    solicitudes_por_pais: await q("SELECT pais, visitas AS n FROM visitas ORDER BY visitas DESC"),
    visitas_por_dia: await q("SELECT dia, SUM(n) AS n FROM eventos WHERE tipo='pagina' AND dia>=?1 GROUP BY dia ORDER BY dia", desde),
    visitas_por_pais: await q("SELECT pais, SUM(n) AS n FROM eventos WHERE tipo='pagina' AND dia>=?1 GROUP BY pais ORDER BY n DESC", desde),
    visitas_hoy_por_pais: await q("SELECT pais, SUM(n) AS n FROM eventos WHERE tipo='pagina' AND dia=?1 GROUP BY pais ORDER BY n DESC", hoy),
    paginas: await q("SELECT valor, SUM(n) AS n FROM eventos WHERE tipo='pagina' AND dia>=?1 GROUP BY valor ORDER BY n DESC", desde),
    idioma: await q("SELECT valor, SUM(n) AS n FROM eventos WHERE tipo='idioma' AND dia>=?1 GROUP BY valor", desde),
    idioma_por_pais: await q("SELECT pais, valor, SUM(n) AS n FROM eventos WHERE tipo='idioma' AND dia>=?1 GROUP BY pais, valor ORDER BY n DESC", desde),
    idioma_por_dia: await q("SELECT dia, valor, SUM(n) AS n FROM eventos WHERE tipo='idioma' AND dia>=?1 GROUP BY dia, valor ORDER BY dia", desde),
    descargas: await q("SELECT valor, SUM(n) AS n FROM eventos WHERE tipo='descarga' AND dia>=?1 GROUP BY valor ORDER BY n DESC", desde),
    descargas_por_pais: await q("SELECT pais, SUM(n) AS n FROM eventos WHERE tipo='descarga' AND dia>=?1 GROUP BY pais ORDER BY n DESC", desde),
    descargas_detalle: await q("SELECT valor, pais, SUM(n) AS n FROM eventos WHERE tipo='descarga' AND dia>=?1 GROUP BY valor, pais ORDER BY n DESC LIMIT 600", desde),
    descargas_por_dia: await q("SELECT dia, SUM(n) AS n FROM eventos WHERE tipo='descarga' AND dia>=?1 GROUP BY dia ORDER BY dia", desde),
    secciones: await q("SELECT valor, SUM(n) AS n FROM eventos WHERE tipo='seccion' AND dia>=?1 GROUP BY valor ORDER BY n DESC", desde),
    app: await q("SELECT valor, SUM(n) AS n FROM eventos WHERE tipo='app' AND dia>=?1 GROUP BY valor", desde),
    app_por_pais: await q("SELECT pais, SUM(n) AS n FROM eventos WHERE tipo='app' AND valor='instalada' AND dia>=?1 GROUP BY pais ORDER BY n DESC", desde),
  };
  return json(out);
}
