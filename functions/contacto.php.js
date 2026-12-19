// Contact form handler on Cloudflare Pages (replaces contacto.php from Hostinger).
// The form keeps posting to /contacto.php, so index.html does not change.
// "Correo" messages are emailed through Resend; "WhatsApp" opens a chat.
// Requires the secret RESEND_API_KEY in the Pages project settings.
const DESTINO = "davidmoralesvargas1994@gmail.com";
const REMITENTE = "Recursos Misioneros <no-reply@biblelingo.org>";
const WHATSAPP = "573204202079";

const limpiar = (t) => String(t || "").replace(/<[^>]*>/g, "").replace(/[\r\n]+/g, " ").trim();
const correoValido = (c) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c);

function pagina(titulo, texto) {
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  return new Response(`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Contacto · Recursos Misioneros</title><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&display=swap" rel="stylesheet"></head>
<body style="margin:0;font-family:Outfit,system-ui,sans-serif;background:#0d1830;color:#f2f1ea;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box"><div style="max-width:520px;text-align:center">
<h1 style="font-weight:500;font-size:40px;margin:0">${esc(titulo)}</h1><p style="font-size:18px;line-height:1.6;color:#c9cfc4;font-weight:300">${esc(texto)}</p>
<a href="/#contacto" style="display:inline-block;margin-top:12px;background:#F5C518;color:#0d1830;text-decoration:none;padding:14px 24px;border-radius:999px;font-weight:600">Volver al inicio</a></div></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } });
}

export async function onRequestGet() {
  return pagina("Contacto", "Usa el formulario de la página de inicio para escribirnos.");
}

export async function onRequestPost({ request, env }) {
  const quiereJson = (request.headers.get("Accept") || "").includes("application/json");
  const responder = (ok, error) => quiereJson
    ? Response.json({ ok, error })
    : pagina(ok ? "¡Gracias por escribirnos!" : "Contacto", ok ? "Recibimos tu mensaje y te responderemos pronto." : error);

  let datos;
  try { datos = await request.formData(); } catch { return responder(false, "No pudimos leer el formulario."); }

  const nombre = limpiar(datos.get("nombre")).slice(0, 80);
  const via = datos.get("via") === "whatsapp" ? "whatsapp" : "correo";
  const correo = String(datos.get("correo") || "").trim().slice(0, 120);
  const mensaje = String(datos.get("mensaje") || "").replace(/<[^>]*>/g, "").trim().slice(0, 2000);

  if (String(datos.get("sitio") || "").trim() !== "") return responder(true, ""); // honeypot: a bot

  if (via === "whatsapp") { // only without JavaScript
    if (nombre && mensaje) {
      return Response.redirect(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hola, soy ${nombre}. ${mensaje}`)}`, 302);
    }
    return responder(false, "Por favor escribe tu nombre y tu mensaje.");
  }

  if (!nombre || !correoValido(correo) || !mensaje) {
    return responder(false, "Por favor escribe tu nombre, un correo válido y tu mensaje.");
  }
  if (!env.RESEND_API_KEY) {
    return responder(false, "No pudimos enviar tu mensaje. Inténtalo de nuevo más tarde o escríbenos por WhatsApp.");
  }

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: REMITENTE,
      to: [DESTINO],
      reply_to: correo,
      subject: `Nuevo mensaje de ${nombre} · recursosmisioneros.org`,
      text: `Nombre: ${nombre}\nCorreo: ${correo}\n\nMensaje:\n${mensaje}\n\n— Enviado desde el formulario de contacto de recursosmisioneros.org\n`,
    }),
  });
  return r.ok
    ? responder(true, "")
    : responder(false, "No pudimos enviar tu mensaje. Inténtalo de nuevo más tarde o escríbenos por WhatsApp.");
}
