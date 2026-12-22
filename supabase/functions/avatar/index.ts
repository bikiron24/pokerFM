// Poker FM: turn a selfie into an avatar in the game's 3D cartoon style.
// The OpenAI key lives only here, as the OPENAI_API_KEY secret.
import { createClient } from "npm:@supabase/supabase-js@2";

const ALLOW = [/^https:\/\/(www\.)?pokerfm\.club$/, /^https:\/\/bikiron24\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
// Tried in order, so the function works before, during and after the move to pokerfm.club.
const REFS = [Deno.env.get("STYLE_REF_URL"), "https://pokerfm.club/av/ref.webp", "https://bikiron24.github.io/pokerFM/av/ref.webp"].filter((u): u is string => !!u);
const MODELS = [Deno.env.get("OPENAI_IMAGE_MODEL") ?? "gpt-image-2.5-sunburst", "gpt-image-2", "gpt-image-1.5"];
const PER_IP = +(Deno.env.get("AVATAR_PER_IP_DAY") ?? 3);
const GLOBAL = +(Deno.env.get("AVATAR_GLOBAL_DAY") ?? 60);
const PROMPT =
  "Image 1 is a photo of a person. Image 2 shows example characters from a game. " +
  "Make ONE new character head of the person in image 1, drawn exactly in the style of image 2: " +
  "glossy soft 3D cartoon render, big friendly eyes, smooth clay-like shading, gentle studio light, bold simple shapes. " +
  "Keep what makes them recognisable: skin tone, hair colour and style, face shape, glasses, facial hair, headwear. " +
  "Just the head like the examples (no neck, no body), facing the camera, centred, filling about 85% of the frame. " +
  "Plain transparent background (if not possible, pure white). No text, no border, no hands, no extra characters.";

let refData: string | null = null;
async function ref() {
  if (refData) return refData;
  let r: Response | null = null;
  for (const url of REFS) {
    const t = await fetch(url).catch(() => null);
    // a parked domain or a missing file can answer 200 with a web page, so check that it is an image
    if (t?.ok && (t.headers.get("content-type") ?? "").startsWith("image/")) { r = t; break; }
    await t?.body?.cancel();
  }
  if (!r) throw new Error("no style reference");
  const b = new Uint8Array(await r.arrayBuffer());
  let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  refData = "data:" + (r.headers.get("content-type") || "image/webp") + ";base64," + btoa(s);
  return refData;
}

async function sha(t: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t + (Deno.env.get("SUPABASE_URL") ?? "")));
  return [...new Uint8Array(d)].slice(0, 12).map(x => x.toString(16).padStart(2, "0")).join("");
}

async function edit(key: string, photo: string) {
  const images = [{ image_url: photo }, { image_url: await ref() }];
  let last = "";
  for (const model of MODELS) {
    for (const transparent of [true, false]) {
      const body: Record<string, unknown> = { model, images, prompt: PROMPT, size: "1024x1024", quality: "medium", output_format: "webp", n: 1 };
      if (transparent) body.background = "transparent";
      const r = await fetch("https://api.openai.com/v1/images/edits", {
        method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j?.data?.[0]?.b64_json) return { img: "data:image/webp;base64," + j.data[0].b64_json, model, transparent };
      last = (j?.error?.message ?? "") + " (" + r.status + ")";
      const m = last.toLowerCase();
      if (r.status === 401 || r.status === 429 || m.includes("safety") || m.includes("moderation")) throw Object.assign(new Error(last), { status: r.status, safety: m.includes("safety") || m.includes("moderation") });
      if (transparent && m.includes("background")) continue; // try again without transparency
      if (r.status === 400 || r.status === 404) break;        // likely the model; try the next one
      throw new Error(last);
    }
  }
  throw new Error(last || "no model worked");
}

Deno.serve(async req => {
  const origin = req.headers.get("origin") ?? "";
  const ok = ALLOW.some(re => re.test(origin));
  const h = { "Access-Control-Allow-Origin": ok ? origin : "https://pokerfm.club", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type", Vary: "Origin", "Content-Type": "application/json" };
  const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: h });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST" || !ok) return out({ error: "forbidden" }, 403);
  const key = Deno.env.get("OPENAI_API_KEY");
  if (!key) return out({ error: "not_set_up" }, 503);
  let photo = "";
  try { photo = String((await req.json()).photo ?? ""); } catch { return out({ error: "bad_request" }, 400); }
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo) || photo.length > 2_000_000) return out({ error: "bad_photo" }, 400);

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: allowed, error } = await db.rpc("avatar_take", { p_key: await sha(ip), p_limit: PER_IP, p_global: GLOBAL });
  if (error) return out({ error: "server" }, 500);
  if (!allowed) return out({ error: "limit" }, 429);
  try {
    const r = await edit(key, photo);
    return out({ img: r.img, transparent: r.transparent });
  } catch (e) {
    const err = e as { status?: number; safety?: boolean; message?: string };
    console.error("openai", err.message);
    if (err.safety) return out({ error: "safety" }, 422);
    if (err.status === 401) return out({ error: "not_set_up" }, 503);
    return out({ error: "busy" }, 502);
  }
});
