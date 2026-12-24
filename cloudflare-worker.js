/**
 * PHARPRO production edge worker.
 * Keeps the Cloudflare deployment aligned with the site's SEO routing while
 * retaining the optional Resend contact endpoint.
 */

const CANONICAL_HOST = "pharpro.co";
const ALLOWED_ORIGINS = ["https://pharpro.co", "https://www.pharpro.co"];
const PERMANENT_REDIRECTS = new Map([
  ["/services/digital", "/services/dvs/"],
  ["/dvs", "/services/dvs/"],
  ["/insights/capa-management-pharmaceutical", "/insights/capa-management-pharma-guide/"],
  ["/insights/inspection-readiness-guide", "/insights/pharmaceutical-inspection-readiness/"],
  // Past training announcements (removed Dec 2026)
  ["/insights/gmp-training-july-2026", "/services/training/"],
  ["/insights/csv-training-august-2026", "/services/training/csv/"],
  ["/insights/csv-training-pharma-june-2026", "/services/training/csv/"],
  ["/register/gmp-training-july-2026", "/services/training/"],
  ["/thank-you/gmp-training-july-2026", "/services/training/"],
  ["/google-ads-gmp-july-2026.html", "/services/training/"],
  ["/insights/gmp-training-september-2026", "/services/training/"],
  ["/insights/gmp-training-september-2026/ar", "/services/training/ar/"],
  ["/insights/csv-training-rescheduled-september-2026", "/services/training/csv/"],
  ["/insights/csv-training-rescheduled-september-2026/ar", "/services/training/ar/"],
  ["/insights/pharpro-dvs-saves-528-hours-ai-validation", "/services/dvs/pricing-roi/"],
  ["/insights/pharpro-dvs-demo-booking", "/services/dvs/#dvs-demo"],
  ["/insights/pharmaceutical-thermal-mapping-services", "/services/temperature-mapping/"],
  ["/insights/pharmaceutical-thermal-mapping-services/ar", "/services/temperature-mapping/ar/"],
]);

// Short links used in social posts; 302 so they can point to the next event later.
const TEMPORARY_REDIRECTS = new Map([
  ["/register", "/services/training/csv/"],
  ["/maco", "/insights/cleaning-validation-maco-acceptance-criteria/"],
  ["/sops", "/resources/csv-sop-kit/"],
]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";

    if (url.hostname === `www.${CANONICAL_HOST}`) {
      url.protocol = "https:";
      url.hostname = CANONICAL_HOST;
      return Response.redirect(url.toString(), 301);
    }

    const routePath = url.pathname === "/" ? "/" : url.pathname.replace(/\/+$/, "");
    const redirectTarget = PERMANENT_REDIRECTS.get(routePath);
    if (redirectTarget) {
      const destination = new URL(redirectTarget, `https://${CANONICAL_HOST}`);
      destination.search = url.search;
      return Response.redirect(destination.toString(), 301);
    }
    const tempTarget = TEMPORARY_REDIRECTS.get(routePath);
    if (tempTarget) {
      const destination = new URL(tempTarget, `https://${CANONICAL_HOST}`);
      destination.search = url.search;
      return Response.redirect(destination.toString(), 302);
    }

    if (request.method === "OPTIONS") {
      return corsResponse(null, 204, origin);
    }

    if (request.method === "POST" && url.pathname === "/api/contact") {
      return handleContact(request, env, origin);
    }

    if (request.method === "POST" && url.pathname === "/api/register") {
      return handleRegistration(request, env, origin);
    }

    if (request.method === "GET" && url.pathname === "/api/seats") {
      return seatsResponse(url, env);
    }

    if (request.method === "GET" && url.pathname === "/api/registrations.csv") {
      return exportRegistrations(url, env);
    }

    const response = await env.ASSETS.fetch(request);

    // Legacy URLs (old /Services/*.html site, *.html article URLs, mixed-case
    // paths) would otherwise return 404. Send them to the live clean URL.
    if (response.status === 404 && (request.method === "GET" || request.method === "HEAD")) {
      const legacyTarget = await findLegacyTarget(url, env);
      if (legacyTarget) {
        return Response.redirect(legacyTarget, 301);
      }
    }

    return withSiteHeaders(response, url.pathname);
  }
};

async function findLegacyTarget(url, env) {
  const original = url.pathname;
  const candidates = [];
  const lower = original.toLowerCase();
  const stripHtml = (p) => p.replace(/(?:\/index)?\.html?$/i, "/");

  if (/\.html?$/i.test(original)) {
    candidates.push(stripHtml(lower));
    candidates.push(stripHtml(original));
  }
  if (lower !== original) {
    candidates.push(lower.endsWith("/") || /\.[a-z0-9]+$/.test(lower) ? lower : `${lower}/`);
  }

  for (const candidate of [...new Set(candidates)]) {
    if (!candidate || candidate === original) continue;
    const probe = new URL(candidate, `https://${CANONICAL_HOST}`);
    const probeResponse = await env.ASSETS.fetch(new Request(probe.toString(), { method: "HEAD" }));
    if (probeResponse.ok) {
      probe.search = url.search;
      return probe.toString();
    }
  }
  return null;
}

function withSiteHeaders(response, pathname) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  headers.set("Content-Security-Policy", [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://assets.calendly.com https://static.cloudflareinsights.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://assets.calendly.com https://static.cloudflareinsights.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self' https://api.web3forms.com https://*.sibforms.com https://www.google-analytics.com https://*.google-analytics.com https://cloudflareinsights.com",
    "frame-src https://assets.calendly.com https://calendly.com https://www.youtube.com",
    "form-action 'self' https://api.web3forms.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "object-src 'none'",
  ].join("; "));

  const contentType = headers.get("Content-Type") || "";
  if (/\.(?:css|js|png|jpe?g|webp|svg|gif|ico|woff2?)$/i.test(pathname)) {
    headers.set("Cache-Control", "public, max-age=604800");
  } else if (pathname === "/sitemap.xml" || pathname === "/feed.xml") {
    headers.set("Cache-Control", "public, max-age=3600");
  } else if (contentType.includes("text/html")) {
    headers.set("Cache-Control", "no-cache, must-revalidate");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function handleContact(request, env, origin) {
  let body;
  try {
    body = await request.json();
  } catch {
    return corsResponse(JSON.stringify({ ok: false, error: "Invalid JSON" }), 400, origin);
  }

  const { name, company, email, service, message, hp } = body;

  if (hp) {
    return corsResponse(JSON.stringify({ ok: true }), 200, origin);
  }

  const rawName = String(name || "").trim();
  const rawCompany = String(company || "").trim();
  const rawEmail = String(email || "").trim();
  const rawService = String(service || "").trim();
  const rawMessage = String(message || "").trim();
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail);

  if (!rawName || !validEmail || !rawMessage || rawName.length > 120 || rawCompany.length > 160 || rawEmail.length > 254 || rawService.length > 160 || rawMessage.length > 5000) {
    return corsResponse(
      JSON.stringify({ ok: false, error: "Please check the required fields and their length." }),
      400,
      origin
    );
  }

  const safeName = escapeHtml(rawName);
  const safeCompany = escapeHtml(rawCompany);
  const safeEmail = escapeHtml(rawEmail);
  const safeService = escapeHtml(rawService);
  const safeMessage = escapeHtml(rawMessage);

  const recipientEmail = env.RECIPIENT_EMAIL || "info@pharpro.co";
  const resendApiKey   = env.RESEND_API_KEY;

  if (!resendApiKey) {
    return corsResponse(
      JSON.stringify({ ok: false, error: "Email service not configured." }),
      500,
      origin
    );
  }

  const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; color: #1C2330;">
      <div style="background:#233A5E; padding: 24px 32px; border-radius: 8px 8px 0 0;">
        <h2 style="color:#fff; margin:0; font-size:18px;">New enquiry — pharpro.co</h2>
      </div>
      <div style="background:#F5EEE8; padding: 32px; border-radius: 0 0 8px 8px; border: 1px solid #E4D9D1;">
        <table style="width:100%; border-collapse:collapse;">
          <tr><td style="padding:8px 0; color:#6B7A99; width:120px; font-size:14px;">Name</td><td style="padding:8px 0; font-weight:600;">${safeName}</td></tr>
          <tr><td style="padding:8px 0; color:#6B7A99; font-size:14px;">Company</td><td style="padding:8px 0;">${safeCompany || "—"}</td></tr>
          <tr><td style="padding:8px 0; color:#6B7A99; font-size:14px;">Email</td><td style="padding:8px 0;"><a href="mailto:${safeEmail}" style="color:#B12C4B;">${safeEmail}</a></td></tr>
          <tr><td style="padding:8px 0; color:#6B7A99; font-size:14px;">Service</td><td style="padding:8px 0;">${safeService || "—"}</td></tr>
        </table>
        <hr style="border:none; border-top:1px solid #E4D9D1; margin:24px 0;" />
        <p style="color:#6B7A99; font-size:14px; margin:0 0 8px;">Message</p>
        <p style="white-space:pre-wrap; margin:0; line-height:1.7;">${safeMessage}</p>
        <hr style="border:none; border-top:1px solid #E4D9D1; margin:24px 0;" />
        <p style="color:#6B7A99; font-size:12px; margin:0;">Submitted via the contact form at pharpro.co. Reply directly to this email to respond to ${safeName}.</p>
      </div>
    </div>
  `;

  try {
    const sendResult = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${resendApiKey}`
      },
      body: JSON.stringify({
        from:     "PHARPRO Website <onboarding@resend.dev>",
        to:       [recipientEmail],
        reply_to: rawEmail,
        subject:  `New enquiry from ${headerText(rawName)}${rawCompany ? ` — ${headerText(rawCompany)}` : ""}`,
        html:     emailHtml
      })
    });

    if (!sendResult.ok) {
      const errText = await sendResult.text();
      console.error("Resend error:", sendResult.status, errText);
      return corsResponse(
        JSON.stringify({ ok: false, error: "Email delivery failed. Please contact us directly." }),
        500,
        origin
      );
    }
  } catch (err) {
    console.error("Fetch error:", err);
    return corsResponse(
      JSON.stringify({ ok: false, error: "Unexpected error. Please contact us directly." }),
      500,
      origin
    );
  }

  return corsResponse(
    JSON.stringify({ ok: true, message: "Message received. We will be in touch within one business day." }),
    200,
    origin
  );
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character]);
}

function headerText(value) {
  return String(value).replace(/[\r\n]+/g, " ").slice(0, 160);
}

function corsResponse(body, status, requestOrigin) {
  const origin = ALLOWED_ORIGINS.includes(requestOrigin) ? requestOrigin : ALLOWED_ORIGINS[0];
  const headers = {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
    "Vary": "Origin"
  };

  return new Response(body, { status, headers });
}


/* ---- Event registrations (Cloudflare KV binding: REGISTRATIONS) ----
 * POST /api/register             stores one registration (from /register/csv-training-december-2026/)
 * GET  /api/registrations.csv?event=csv-training-december-2026&token=SECRET
 *                                 downloads all registrations as CSV; SECRET is the
 *                                 REGISTRATIONS_TOKEN secret set in the Cloudflare dashboard.
 *      add &delete=<id> to remove one entry (e.g. a test). */
const REG_EVENTS = new Set(["csv-training-december-2026"]);
const REG_CAPACITY = { "csv-training-december-2026": 20 };
// SHA-256 of the export key (the key itself is never stored in the code). A REGISTRATIONS_TOKEN
// secret set in the Cloudflare dashboard, if present, takes precedence.
const REG_TOKEN_SHA256 = "dc4e6f8439b15b68c56ac52462c13899e54133f8596ce528190cc14f69b079ed";
const REG_FIELDS = ["id", "submitted_at", "name", "company", "job", "email", "phone", "participants", "pricing", "price_each_jod", "total_jod", "notes"];

async function handleRegistration(request, env, origin) {
  if (!ALLOWED_ORIGINS.includes(origin)) {
    return corsResponse(JSON.stringify({ ok: false, error: "Forbidden" }), 403, origin);
  }
  if (!env.REGISTRATIONS) {
    return corsResponse(JSON.stringify({ ok: false, error: "Storage not configured" }), 503, origin);
  }
  let b;
  try { b = await request.json(); } catch { return corsResponse(JSON.stringify({ ok: false, error: "Invalid JSON" }), 400, origin); }
  if (b.website) return corsResponse(JSON.stringify({ ok: true }), 200, origin);

  const event = REG_EVENTS.has(b.event) ? b.event : "csv-training-december-2026";
  const t = (v, n) => String(v ?? "").trim().slice(0, n);
  const rec = {
    name: t(b.name, 120), company: t(b.company, 160), job: t(b.job, 120), email: t(b.email, 254),
    phone: t(b.phone, 40), participants: Math.min(10, Math.max(1, parseInt(b.participants, 10) || 1)),
    pricing: t(b.pricing, 60), price_each_jod: Number(b.price_each_jod) || 0, total_jod: Number(b.total_jod) || 0,
    notes: t(b.notes, 2000),
  };
  if (!rec.name || !rec.company || !rec.job || !rec.phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rec.email)) {
    return corsResponse(JSON.stringify({ ok: false, error: "Please check the required fields." }), 400, origin);
  }
  const capacity = REG_CAPACITY[event];
  if (capacity) {
    const taken = await seatsTaken(env, event);
    const remaining = Math.max(0, capacity - taken);
    if (rec.participants > remaining) {
      return corsResponse(JSON.stringify({ ok: false, error: "full", remaining }), 409, origin);
    }
  }
  const now = new Date();
  rec.submitted_at = now.toISOString();
  rec.id = now.getTime().toString(36) + "-" + crypto.randomUUID().slice(0, 8);
  await env.REGISTRATIONS.put(`reg:${event}:${rec.id}`, JSON.stringify(rec));
  return corsResponse(JSON.stringify({ ok: true }), 200, origin);
}

async function exportRegistrations(url, env) {
  const token = url.searchParams.get("token") || "";
  const plain = (body, status) => new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  if (!env.REGISTRATIONS) return plain("Registrations storage is not configured.", 503);
  let authorised = false;
  if (token.length >= 16) {
    if (env.REGISTRATIONS_TOKEN) {
      authorised = timingSafeEqual(token, env.REGISTRATIONS_TOKEN);
    } else {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
      const hex = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
      authorised = timingSafeEqual(hex, REG_TOKEN_SHA256);
    }
  }
  if (!authorised) return plain("Not authorised.", 403);
  const event = REG_EVENTS.has(url.searchParams.get("event")) ? url.searchParams.get("event") : "csv-training-december-2026";

  const del = url.searchParams.get("delete");
  if (del) {
    await env.REGISTRATIONS.delete(`reg:${event}:${del.replace(/[^a-z0-9-]/gi, "")}`);
    return plain(`Deleted ${del}`, 200);
  }

  const rows = await readRegistrations(env, event);
  rows.sort((a, b) => String(a.submitted_at).localeCompare(String(b.submitted_at)));

  const cell = v => {
    let s = String(v ?? "");
    // stop spreadsheet formula injection; plain phone numbers like +962 7X keep their sign
    if (/^[=@\t\r]/.test(s) || (/^[+\-]/.test(s) && /[^0-9\s()+\-]/.test(s))) s = "'" + s;
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const csv = "\ufeff" + [REG_FIELDS.join(","), ...rows.map(r => REG_FIELDS.map(f => cell(r[f])).join(","))].join("\r\n") + "\r\n";
  return new Response(csv, { status: 200, headers: {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="${event}-registrations.csv"`,
    "Cache-Control": "no-store", "X-Robots-Tag": "noindex",
  } });
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}


async function readRegistrations(env, event) {
  const rows = [];
  let cursor;
  do {
    const page = await env.REGISTRATIONS.list({ prefix: `reg:${event}:`, cursor });
    const vals = await Promise.all(page.keys.map(k => env.REGISTRATIONS.get(k.name, "json")));
    vals.forEach(v => v && rows.push(v));
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return rows;
}

async function seatsTaken(env, event) {
  const rows = await readRegistrations(env, event);
  return rows.reduce((n, r) => n + (Number(r.participants) || 0), 0);
}

async function seatsResponse(url, env) {
  const event = REG_EVENTS.has(url.searchParams.get("event")) ? url.searchParams.get("event") : "csv-training-december-2026";
  const capacity = REG_CAPACITY[event] || null;
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  if (!env.REGISTRATIONS || !capacity) return new Response(JSON.stringify({ ok: false }), { status: 503, headers });
  const taken = await seatsTaken(env, event);
  return new Response(JSON.stringify({ ok: true, capacity, remaining: Math.max(0, capacity - taken) }), { status: 200, headers });
}
