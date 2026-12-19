// PDFs with ?descargar=1 are sent as a download (phones and in-app browsers
// such as WhatsApp or Facebook ignore the HTML "download" attribute).
// Same rule the old .htaccess had on Hostinger.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const response = await context.next();
  if (url.searchParams.get("descargar") === "1" && url.pathname.toLowerCase().endsWith(".pdf")) {
    const name = decodeURIComponent(url.pathname.split("/").pop() || "archivo.pdf").replace(/"/g, "");
    const download = new Response(response.body, response);
    const ascii = name.normalize("NFD").replace(/[^\x20-\x7e]/g, "");
    download.headers.set("Content-Disposition", `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`);
    return download;
  }
  return response;
}
