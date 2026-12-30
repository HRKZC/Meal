import type { VercelRequest, VercelResponse } from "@vercel/node";
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ok:false,message:"Method not allowed"});
  const endpoint = process.env.GAS_WEB_APP_URL;
  if (!endpoint) return res.status(503).json({ok:false,code:"BACKEND_NOT_CONFIGURED",message:"خدمة النظام غير متاحة حاليًا. يرجى التواصل مع الدعم."});
  try {
    const upstream = await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(req.body??{}),redirect:"follow"});
    const raw = await upstream.text();
    let payload: unknown;
    try { payload=JSON.parse(raw); } catch { return res.status(502).json({ok:false,code:"INVALID_BACKEND_RESPONSE",message:"تعذر قراءة استجابة الخدمة."}); }
    return res.status(upstream.ok?200:upstream.status).json(payload);
  } catch { return res.status(502).json({ok:false,code:"BACKEND_UNREACHABLE",message:"تعذر الاتصال بالخدمة. حاول مرة أخرى."}); }
}