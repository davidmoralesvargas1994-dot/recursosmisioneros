// Runs before every request on Cloudflare Pages.
// 1) PDFs with ?descargar=1 are sent as a download (phones and in-app browsers
//    such as WhatsApp or Facebook ignore the HTML "download" attribute).
// 2) Counts page views per country in D1 (binding DB) for the
//    "Una misión que trasciende fronteras" world counter. Only real HTML pages
//    viewed by people are counted: no files, no bots, no link previews.
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|curl|wget|python|headless|monitor|lighthouse|pingdom|uptime/i;

function esVisita(request, response) {
  if (request.method !== "GET" || response.status !== 200) return false;
  if (!(response.headers.get("Content-Type") || "").includes("text/html")) return false;
  const purpose = request.headers.get("Sec-Purpose") || request.headers.get("Purpose") || "";
  if (/prefetch|prerender/i.test(purpose)) return false;
  return !BOT.test(request.headers.get("User-Agent") || "");
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const response = await context.next();

  if (url.searchParams.get("descargar") === "1" && url.pathname.toLowerCase().endsWith(".pdf")) {
    const name = decodeURIComponent(url.pathname.split("/").pop() || "archivo.pdf").replace(/"/g, "");
    const ascii = name.normalize("NFD").replace(/[^\x20-\x7e]/g, "");
    const download = new Response(response.body, response);
    download.headers.set("Content-Disposition", `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`);
    return download;
  }

  const pais = String(request.cf?.country || "").toLowerCase();
  if (env.DB && /^[a-z]{2}$/.test(pais) && pais !== "xx" && esVisita(request, response)) {
    context.waitUntil(
      env.DB.prepare("INSERT INTO visitas (pais, visitas) VALUES (?1, 1) ON CONFLICT(pais) DO UPDATE SET visitas = visitas + 1")
        .bind(pais).run().catch(() => {})
    );
  }
  return response;
}
