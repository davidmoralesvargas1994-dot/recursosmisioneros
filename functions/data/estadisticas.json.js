// Live world counter: the accumulated totals in the static file
// data/estadisticas.json (the history counted on Hostinger) plus the page
// views counted on Cloudflare since the move (D1 table "visitas").
export async function onRequestGet({ request, env }) {
  const base = await env.ASSETS.fetch(new URL("/data/estadisticas.json", request.url)).then((r) => r.json());
  const acum = Object.fromEntries((base.paises || []).map(([c, n]) => [c, n]));
  let nuevas = 0;
  if (env.DB) {
    try {
      const { results } = await env.DB.prepare("SELECT pais, visitas FROM visitas").all();
      for (const { pais, visitas } of results) { acum[pais] = (acum[pais] || 0) + visitas; nuevas += visitas; }
    } catch (e) { /* keep the base data if D1 fails */ }
  }
  const paises = Object.entries(acum).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  const previas = Number(base.previas || 0);
  const datos = {
    actualizado: new Date().toISOString(),
    fuente: "Acumulado histórico + solicitudes contadas en Cloudflare (en tiempo real)",
    previas,
    nuevas_cloudflare: nuevas,
    total: paises.reduce((s, [, n]) => s + n, 0) + previas,
    paises,
  };
  return new Response(JSON.stringify(datos), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}
