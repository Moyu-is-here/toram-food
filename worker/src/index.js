/**
 * 托蘭料理地址表：回報接收程式（Cloudflare Worker）
 *
 * 網站送出回報 → 這裡驗證（人機驗證、頻率、格式、是否在表上）→ 轉交 Google Apps Script 收件口 → 寫進「回報收件匣」表格
 *
 * 需要的設定（Cloudflare 後台 → Worker → Settings → Variables and Secrets）：
 *   TURNSTILE_SECRET     Turnstile 的 Secret Key（加密）
 *   APPS_SCRIPT_URL      Apps Script 收件口網址（加密）
 *   APPS_SCRIPT_SECRET   收件口密碼，要跟 Apps Script 的 SECRET 一樣（加密）
 *   ALLOWED_ORIGIN       網站網址，例 https://moyu-is-here.github.io（多個用逗號分隔）
 *   FOOD_JSON_URL        food.json 網址，例 https://moyu-is-here.github.io/toram-food/data/food.json
 * 選用：wrangler.toml 的 REPORT_LIMITER（同一 IP 每分鐘最多幾次）
 */
import { validateReport } from "./validate.js";

const json = (obj, status, headers) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", ...headers } });

function corsHeaders(request, env) {
  const origin = request.headers.get("origin") || "";
  const allowed = (env.ALLOWED_ORIGIN || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!allowed.includes(origin)) return null;
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type",
    "access-control-max-age": "86400",
    vary: "origin",
  };
}

async function loadFood(env, ctx) {
  const cache = caches.default;
  const key = new Request(env.FOOD_JSON_URL);
  let res = await cache.match(key);
  if (!res) {
    res = await fetch(env.FOOD_JSON_URL, { cf: { cacheTtl: 300 } });
    if (!res.ok) throw new Error("food.json 讀取失敗");
    res = new Response(res.body, res);
    res.headers.set("cache-control", "max-age=300");
    ctx.waitUntil(cache.put(key, res.clone()));
  }
  return res.json();
}

async function verifyTurnstile(token, ip, env) {
  if (!token) return false;
  const form = new FormData();
  form.append("secret", env.TURNSTILE_SECRET);
  form.append("response", token);
  if (ip) form.append("remoteip", ip);
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
  const data = await r.json();
  return data.success === true;
}

export default {
  async fetch(request, env, ctx) {
    const cors = corsHeaders(request, env);
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: cors ? 204 : 403, headers: cors || {} });
    if (!cors) return json({ ok: false, error: "來源不允許" }, 403);
    if (url.pathname !== "/report" || request.method !== "POST") return json({ ok: false, error: "Not found" }, 404, cors);

    const ip = request.headers.get("cf-connecting-ip") || "";
    if (env.REPORT_LIMITER) {
      const { success } = await env.REPORT_LIMITER.limit({ key: ip || "unknown" });
      if (!success) return json({ ok: false, error: "回報太頻繁，請稍後再試。" }, 429, cors);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ ok: false, error: "格式錯誤" }, 400, cors);
    }
    // 蜜罐：人不會填，機器人會填 → 假裝成功直接丟掉
    if (body.website) return json({ ok: true }, 200, cors);

    if (!(await verifyTurnstile(body.turnstileToken, ip, env)))
      return json({ ok: false, error: "人機驗證沒有通過，請重新整理再試一次。" }, 400, cors);

    let food;
    try {
      food = await loadFood(env, ctx);
    } catch {
      return json({ ok: false, error: "暫時無法檢查資料，請稍後再試。" }, 503, cors);
    }
    const v = validateReport(body, food);
    if (!v.ok) return json({ ok: false, error: v.error }, 400, cors);

    const r = await fetch(env.APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret: env.APPS_SCRIPT_SECRET, source: "網站", ...v.report }),
      redirect: "follow",
    });
    let res = {};
    try {
      res = await r.json();
    } catch {}
    if (!res.ok) return json({ ok: false, error: "寫入收件匣失敗，請稍後再試。" }, 502, cors);
    return json({ ok: true, id: res.id, merged: !!res.merged }, 200, cors);
  },
};
