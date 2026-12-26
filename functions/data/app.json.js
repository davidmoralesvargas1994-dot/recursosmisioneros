// App (PWA) totals: installs, button views/taps and daily opens (anonymous, from table "eventos").
export async function onRequestGet({ env }) {
  const datos = { actualizado: new Date().toISOString(), totales: {}, por_dia: [], paises: [] };
  if (env.DB) {
    try {
      const t = await env.DB.prepare("SELECT valor, SUM(n) AS n FROM eventos WHERE tipo = 'app' GROUP BY valor").all();
      for (const r of t.results) datos.totales[r.valor] = r.n;
      const d = await env.DB.prepare("SELECT dia, valor, SUM(n) AS n FROM eventos WHERE tipo = 'app' GROUP BY dia, valor ORDER BY dia DESC LIMIT 120").all();
      datos.por_dia = d.results;
      const p = await env.DB.prepare("SELECT pais, SUM(n) AS n FROM eventos WHERE tipo = 'app' AND valor = 'instalada' GROUP BY pais ORDER BY n DESC").all();
      datos.paises = p.results;
    } catch (e) { /* table may not exist yet */ }
  }
  return new Response(JSON.stringify(datos, null, 1), { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}
