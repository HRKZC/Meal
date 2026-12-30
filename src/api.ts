export type ApiResult<T> = { ok: true; data: T } | { ok: false; message: string; code?: string };
async function call<T>(action: string, payload: Record<string, unknown> = {}): Promise<ApiResult<T>> {
  try {
    const response = await fetch("/api/meal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...payload }) });
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.ok === false) return { ok: false, message: result?.message || "تعذر تنفيذ الطلب.", code: result?.code };
    return { ok: true, data: (result?.data ?? result) as T };
  } catch { return { ok: false, message: "لا يوجد اتصال بالخدمة. تحقق من الإنترنت وحاول مجددًا." }; }
}
export const mealApi = {
  employeeLogin: (employeeId: string, pin: string) => call<{sessionToken:string;employee:{id:string;name:string;department?:string;photoUrl?:string}}>("employeeLogin",{employeeId,pin}),
  cashierLogin: (cashierId: string, pin: string) => call<{sessionToken:string;cashier:{id:string;name:string;cafeteria?:string}}>("cashierLogin",{cashierId,pin}),
  employeeStatus: (sessionToken: string) => call<{status:"AVAILABLE"|"REDEEMED"|"INELIGIBLE";message?:string}>("getMealStatus",{sessionToken}),
  issueQr: (sessionToken: string) => call<{qrPayload:string;expiresAt:string;ttlSeconds:number}>("issueMealQr",{sessionToken}),
  cashierPreview: (sessionToken: string, qrPayload: string) => call<{valid:boolean;employee:{id:string;name:string;department?:string;photoDataUrl?:string};cafeteriaName?:string}>("cashierPreviewQr",{sessionToken,qrPayload}),
  confirmMeal: (sessionToken: string, qrPayload: string) => call<{success:boolean;message?:string}>("confirmMeal",{sessionToken,qrPayload}),
  logout: (sessionToken: string) => call("logout",{sessionToken})
};
