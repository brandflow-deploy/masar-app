// Masar: send due task reminders as real Web Push, even when the app is closed.
// Called every minute by pg_cron. Secrets: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY,
// VAPID_SUBJECT, PUSH_CRON_SECRET (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are provided by Supabase).
import { createClient } from "jsr:@supabase/supabase-js@2";

const enc = new TextEncoder();
const LEAD_MINUTES = 60;      // remind one hour before the task time
const LOOK_BACK_MIN = 120;    // do not ring for something older than two hours
const TZ = "Africa/Cairo";

const VAPID_PUBLIC = Deno.env.get("VAPID_PUBLIC_KEY") ?? "";
const VAPID_PRIVATE = Deno.env.get("VAPID_PRIVATE_KEY") ?? "";   // pkcs8, base64url
const VAPID_PRIVATE_D = Deno.env.get("VAPID_PRIVATE_D") ?? "";   // or just the d value; x and y come from the public key
const VAPID_SUBJECT = Deno.env.get("VAPID_SUBJECT") ?? "mailto:belvoura@gmail.com";
const CRON_SECRET = Deno.env.get("PUSH_CRON_SECRET") ?? "";

function b64uToBytes(s: string): Uint8Array {
  let t = s.replace(/-/g, "+").replace(/_/g, "/");
  while (t.length % 4) t += "=";
  const bin = atob(t);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function b64u(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function concat(...parts: Uint8Array[]): Uint8Array {
  const n = parts.reduce((a, p) => a + p.length, 0);
  const out = new Uint8Array(n);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

let vapidKey: CryptoKey | null = null;
async function vapidAuth(endpoint: string): Promise<string> {
  if (!vapidKey) {
    if (VAPID_PRIVATE) {
      vapidKey = await crypto.subtle.importKey(
        "pkcs8", b64uToBytes(VAPID_PRIVATE),
        { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"],
      );
    } else {
      const pub = b64uToBytes(VAPID_PUBLIC);          // 0x04 || X(32) || Y(32)
      const jwk = {
        kty: "EC", crv: "P-256", ext: true,
        x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)), d: VAPID_PRIVATE_D,
      };
      vapidKey = await crypto.subtle.importKey(
        "jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"],
      );
    }
  }
  const aud = new URL(endpoint).origin;
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(enc.encode(JSON.stringify({
    aud, exp: Math.floor(Date.now() / 1000) + 6 * 3600, sub: VAPID_SUBJECT,
  })));
  const input = `${head}.${body}`;
  const sig = new Uint8Array(await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" }, vapidKey, enc.encode(input),
  ));
  return `vapid t=${input}.${b64u(sig)}, k=${VAPID_PUBLIC}`;
}

async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, len * 8);
  return new Uint8Array(bits);
}

// RFC 8291 payload encryption (aes128gcm)
async function encryptBody(p256dh: string, auth: string, payload: Uint8Array): Promise<Uint8Array> {
  const uaPub = b64uToBytes(p256dh);
  const authSecret = b64uToBytes(auth);
  const eph = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", eph.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, eph.privateKey, 256));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hkdf(authSecret, shared, concat(enc.encode("WebPush: info\0"), uaPub, asPub), 32);
  const cek = await hkdf(salt, prk, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, prk, enc.encode("Content-Encoding: nonce\0"), 12);
  const padded = new Uint8Array(payload.length + 1);
  padded.set(payload);
  padded[payload.length] = 2;
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, padded));
  const rs = new Uint8Array(4);
  new DataView(rs.buffer).setUint32(0, 4096);
  return concat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}

Deno.serve(async (req) => {
  if (CRON_SECRET && req.headers.get("x-masar-secret") !== CRON_SECRET) {
    return new Response("no", { status: 401 });
  }
  const sb = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  const { data: due, error } = await sb.rpc("due_reminders", { lead_minutes: LEAD_MINUTES, look_back_minutes: LOOK_BACK_MIN });
  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });

  let sent = 0, failed = 0, dropped = 0;
  for (const row of due ?? []) {
    const { data: subs } = await sb.from("push_subscriptions").select("*").eq("user_id", row.user_id);
    if (!subs || !subs.length) continue;
    const body = JSON.stringify({
      title: "تذكير · مسار",
      body: row.title,
      taskId: row.task_id,
      lang: "ar",
    });
    for (const s of subs) {
      try {
        const payload = await encryptBody(s.p256dh, s.auth, enc.encode(body));
        const res = await fetch(s.endpoint, {
          method: "POST",
          headers: {
            "Authorization": await vapidAuth(s.endpoint),
            "Content-Encoding": "aes128gcm",
            "Content-Type": "application/octet-stream",
            "TTL": "3600",
            "Urgency": "high",
          },
          body: payload,
        });
        if (res.status === 404 || res.status === 410) {
          await sb.from("push_subscriptions").delete().eq("endpoint", s.endpoint);
          dropped++;
        } else if (res.ok) {
          sent++;
          await sb.from("push_subscriptions").update({ last_ok_at: new Date().toISOString() }).eq("endpoint", s.endpoint);
        } else {
          failed++;
        }
      } catch (_e) {
        failed++;
      }
    }
    await sb.from("push_log").upsert({ key: row.log_key, user_id: row.user_id });
  }
  return new Response(JSON.stringify({ due: (due ?? []).length, sent, failed, dropped }), {
    headers: { "Content-Type": "application/json" },
  });
});
