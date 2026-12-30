export type ApiResult<T> = { ok: true; data: T } | { ok: false; message: string; code?: string };

async function call<T>(action: string, payload: Record<string, unknown> = {}): Promise<ApiResult<T>> {
  try {
    const response = await fetch("/api/meal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...payload })
    });
    const result = await response.json();
    if (!response.ok || result?.ok === false) {
      return { ok: false, message: result?.message || "تعذر تنفيذ الطلب.", code: result?.code };
    }
    return { ok: true, data: (result?.data ?? result) as T };
  } catch {
    return { ok: false, message: "لا يوجد اتصال بالخدمة. تحقق من الإنترنت وحاول مجددًا." };
  }
}

/**
 * Expected Apps Script actions:
 * employeeLogin { employeeId, pin }
 * getMealStatus { sessionToken }
 * issueMealQr { sessionToken }
 * logout { sessionToken }
 *
 * These action names are an integration contract, not a claim that the
 * user's existing Apps Script already implements them.
 */
export const mealApi = {
  login: (employeeId: string, pin: string) =>
    call<{ sessionToken: string; employee: { id: string; name: string; department?: string; photoUrl?: string } }>(
      "employeeLogin", { employeeId, pin }
    ),
  status: (sessionToken: string) =>
    call<{ eligible: boolean; status: "AVAILABLE" | "REDEEMED" | "INELIGIBLE"; message?: string; nextEligibleDate?: string }>(
      "getMealStatus", { sessionToken }
    ),
  qr: (sessionToken: string) =>
    call<{ qrPayload: string; expiresAt: string; ttlSeconds: number }>(
      "issueMealQr", { sessionToken }
    ),
  logout: (sessionToken: string) => call("logout", { sessionToken })
};