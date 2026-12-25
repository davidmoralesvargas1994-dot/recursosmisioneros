// Totals for the private statistics page: languages, homepage sections, downloads,
// pages and countries for the last N days (default 30). Anonymous aggregates only.
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const dias = Math.min(365, Math.max(1, parseInt(url.searchParams.get("dias") || "30", 10) || 30));
  const desde = new Date(Date.now() - (dias - 1) * 864e5).toISOString().slice(0, 10);
  const salida = { desde, dias, idioma: [], seccion: [], descarga: [], pagina: [], paises: [], porDia: [] };
  if (env.DB) {
    try {
      const q = (sql, ...b) => env.DB.prepare(sql).bind(...b).all().then((r) => r.results || []);
      for (const t of ["idioma", "seccion", "descarga", "pagina"]) {
        salida[t] = await q("SELECT valor, SUM(n) AS n FROM eventos WHERE tipo = ?1 AND dia >= ?2 GROUP BY valor ORDER BY n DESC LIMIT 60", t, desde);
      }
      salida.paises = await q("SELECT pais, SUM(n) AS n FROM eventos WHERE tipo = 'pagina' AND dia >= ?1 GROUP BY pais ORDER BY n DESC LIMIT 80", desde);
      salida.idiomaPais = await q("SELECT pais, valor, SUM(n) AS n FROM eventos WHERE tipo = 'idioma' AND dia >= ?1 GROUP BY pais, valor ORDER BY n DESC LIMIT 120", desde);
      salida.porDia = await q("SELECT dia, SUM(n) AS n FROM eventos WHERE tipo = 'pagina' AND dia >= ?1 GROUP BY dia ORDER BY dia", desde);
    } catch (e) { salida.nota = "Todavía no hay datos."; }
  }
  return new Response(JSON.stringify(salida), { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
