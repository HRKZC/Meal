import type { VercelRequest, VercelResponse } from "@vercel/node";

/**
 * Thin server-side proxy. It keeps the Apps Script endpoint out of the browser.
 * The Apps Script project must implement the agreed JSON action contract.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, message: "Method not allowed" });
  }

  const endpoint = process.env.GAS_WEB_APP_URL;
  if (!endpoint) {
    return res.status(503).json({
      ok: false,
      code: "BACKEND_NOT_CONFIGURED",
      message: "لم يتم ربط Google Apps Script بعد. أضف GAS_WEB_APP_URL في إعدادات Vercel."
    });
  }

  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body ?? {}),
      redirect: "follow"
    });

    const raw = await upstream.text();
    let payload: unknown;
    try {
      payload = JSON.parse(raw);
    } catch {
      return res.status(502).json({
        ok: false,
        code: "INVALID_BACKEND_RESPONSE",
        message: "استجابة Google Apps Script ليست JSON صالحًا."
      });
    }
    return res.status(upstream.ok ? 200 : upstream.status).json(payload);
  } catch {
    return res.status(502).json({
      ok: false,
      code: "BACKEND_UNREACHABLE",
      message: "تعذر الاتصال بخدمة الوجبات. حاول مرة أخرى."
    });
  }
}