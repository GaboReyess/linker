import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const DEFAULT_ALLOWED_ORIGINS = [
  "https://linker-smoky.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

function getCorsHeaders(req: Request): Record<string, string> {
  const configured = (Deno.env.get("ALLOWED_ORIGINS") ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  const allowedOrigins = configured.length > 0 ? configured : DEFAULT_ALLOWED_ORIGINS;
  const requestOrigin = req.headers.get("Origin") ?? "";
  const allowOrigin = allowedOrigins.includes(requestOrigin)
    ? requestOrigin
    : allowedOrigins[0];

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
}

function isBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    lower === "localhost" ||
    lower === "127.0.0.1" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower === "::" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal") ||
    lower.startsWith("fc") ||
    lower.startsWith("fd") ||
    lower.startsWith("fe80:")
  ) {
    return true;
  }
  const parts = lower.split(".").map(Number);
  if (parts.length === 4 && parts.every((n) => !Number.isNaN(n))) {
    if (parts[0] === 0 || parts[0] === 10 || parts[0] === 127) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
  }
  return false;
}

async function checkSingleUrl(rawUrl: string) {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { status: "broken", reason: "invalid_protocol" };
    }
    if (isBlockedHost(parsed.hostname)) {
      return { status: "broken", reason: "blocked_host" };
    }
  } catch {
    return { status: "broken", reason: "invalid_url" };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);

  try {
    let res = await fetch(parsed.toString(), {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal,
      headers: { "User-Agent": "LinkerHealthCheck/1.0" },
    });

    if (res.status === 405 || res.status === 403) {
      res = await fetch(parsed.toString(), {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: { "User-Agent": "LinkerHealthCheck/1.0" },
      });
    }

    if (res.status >= 200 && res.status < 400) {
      return { status: "ok", code: res.status };
    }
    if (res.status === 404 || res.status === 410 || res.status >= 500) {
      return { status: "broken", code: res.status };
    }
    return { status: "warning", code: res.status };
  } catch (err) {
    const msg = String(err?.message || err || "").toLowerCase();
    if (err?.name === "AbortError" || msg.includes("timed out") || msg.includes("abort")) {
      return { status: "timeout" };
    }
    if (msg.includes("certificate") || msg.includes("ssl") || msg.includes("tls")) {
      return { status: "ssl_error" };
    }
    return { status: "broken" };
  } finally {
    clearTimeout(timer);
  }
}

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const rawUrls = Array.isArray(body?.urls) ? body.urls : [];
    const uniqueUrls = [...new Set(rawUrls.filter((u) => typeof u === "string"))].slice(0, 25);

    const entries = await Promise.all(
      uniqueUrls.map(async (url) => [url, await checkSingleUrl(url)])
    );

    return new Response(
      JSON.stringify({ results: Object.fromEntries(entries) }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch {
    return new Response(
      JSON.stringify({ error: "Solicitud inválida" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
