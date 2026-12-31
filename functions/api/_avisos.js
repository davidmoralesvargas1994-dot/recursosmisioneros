// Shared helpers for the optional "new material" notifications (Web Push, no payload).
// Only the push address given by the phone and its language are kept. The signing key is
// created once by the server and never leaves the database.
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const txt = (o) => b64(new TextEncoder().encode(JSON.stringify(o)));
export const HOSTS = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)$/;

export async function tablas(db) {
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS avisos_sus (id INTEGER PRIMARY KEY AUTOINCREMENT, endpoint TEXT NOT NULL UNIQUE, idioma TEXT NOT NULL DEFAULT 'es', dia TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS avisos (id INTEGER PRIMARY KEY AUTOINCREMENT, es TEXT NOT NULL, en TEXT NOT NULL, url TEXT NOT NULL, ts TEXT NOT NULL, enviados INTEGER NOT NULL DEFAULT 0)"),
    db.prepare("CREATE TABLE IF NOT EXISTS avisos_clave (id INTEGER PRIMARY KEY CHECK (id = 1), pub TEXT NOT NULL, priv TEXT NOT NULL)"),
  ]);
}
export async function clave(db) {
  let f = await db.prepare("SELECT pub, priv FROM avisos_clave WHERE id = 1").first();
  if (!f) {
    const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const pub = b64(await crypto.subtle.exportKey("raw", k.publicKey)), priv = JSON.stringify(await crypto.subtle.exportKey("jwk", k.privateKey));
    await db.prepare("INSERT OR IGNORE INTO avisos_clave (id, pub, priv) VALUES (1, ?1, ?2)").bind(pub, priv).run();
    f = await db.prepare("SELECT pub, priv FROM avisos_clave WHERE id = 1").first();
  }
  return f;
}
export async function firmador(db) {   // VAPID: one signature per push service, reused in the batch
  const f = await clave(db), key = await crypto.subtle.importKey("jwk", JSON.parse(f.priv), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]), hechos = {};
  return async (origen) => {
    if (!hechos[origen]) {
      const t = txt({ typ: "JWT", alg: "ES256" }) + "." + txt({ aud: origen, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "https://recursosmisioneros.org" });
      hechos[origen] = "vapid t=" + t + "." + b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(t))) + ", k=" + f.pub;
    }
    return hechos[origen];
  };
}
