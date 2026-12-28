// Anonymous usage totals from table "eventos": which pages, homepage sections and files are
// used most, page-view language, and the countries behind them. Only daily counts, nothing personal.
export async function onRequestGet({ env }) {
  const datos = { actualizado: new Date().toISOString(), desde: null, tipos: {}, paises_eventos: [], ultimos_30_dias: {} };
  if (env.DB) {
    try {
      const f = await env.DB.prepare("SELECT MIN(dia) AS d FROM eventos").first();
      datos.desde = f && f.d;
      const t = await env.DB.prepare("SELECT tipo, valor, SUM(n) AS n FROM eventos GROUP BY tipo, valor ORDER BY n DESC").all();
      for (const r of t.results) (datos.tipos[r.tipo] = datos.tipos[r.tipo] || []).push([r.valor, r.n]);
      const m = await env.DB.prepare("SELECT tipo, valor, SUM(n) AS n FROM eventos WHERE dia >= date('now','-30 day') GROUP BY tipo, valor ORDER BY n DESC").all();
      for (const r of m.results) (datos.ultimos_30_dias[r.tipo] = datos.ultimos_30_dias[r.tipo] || []).push([r.valor, r.n]);
      const p = await env.DB.prepare("SELECT pais, SUM(n) AS n FROM eventos WHERE tipo IN ('pagina','idioma') GROUP BY pais ORDER BY n DESC").all();
      datos.paises_eventos = p.results.map((r) => [r.pais, r.n]);
    } catch (e) { datos.error = "sin datos"; }
  }
  return new Response(JSON.stringify(datos, null, 1), { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}
