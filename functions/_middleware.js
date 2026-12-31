// Runs before every request on Cloudflare Pages.
// 1) PDFs with ?descargar=1 are sent as a download (phones and in-app browsers
//    such as WhatsApp or Facebook ignore the HTML "download" attribute).
// 2) Counts EVERY request per country in D1 (binding DB) for the
//    "Una misión que trasciende fronteras" world counter: pages, images,
//    PDFs, presentations, bots and link previews, like Hostinger did.

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  // One single address for Google: www.recursosmisioneros.org -> recursosmisioneros.org
  // (same page, query kept, so printed QR codes with www keep working).
  // Before the counter, so a visit is not counted twice.
  if (url.hostname === "www.recursosmisioneros.org" &&
      (request.method === "GET" || request.method === "HEAD") &&
      !url.pathname.startsWith("/.well-known/")) {
    url.hostname = "recursosmisioneros.org";
    return Response.redirect(url.toString(), 301);
  }

  const response = await context.next();

  const pais = String(request.cf?.country || "").toLowerCase();
  // Counted before the PDF download rule so downloads add up too.
  // The PDF reader asks for a file in pieces: only the first piece counts.
  const pieza = /^bytes=[1-9]/.test(request.headers.get("range") || "");
  if (env.DB && !pieza && /^[a-z]{2}$/.test(pais) && pais !== "xx") {
    context.waitUntil(
      env.DB.prepare("INSERT INTO visitas (pais, visitas) VALUES (?1, 1) ON CONFLICT(pais) DO UPDATE SET visitas = visitas + 1")
        .bind(pais).run().catch(() => {})
    );
  }

  if (url.searchParams.get("descargar") === "1" && url.pathname.toLowerCase().endsWith(".pdf")) {
    const name = decodeURIComponent(url.pathname.split("/").pop() || "archivo.pdf").replace(/"/g, "");
    const ascii = name.normalize("NFD").replace(/[^\x20-\x7e]/g, "");
    const download = new Response(response.body, response);
    download.headers.set("Content-Disposition", `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`);
    return download;
  }

  return response;
}
