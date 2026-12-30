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
  employeeLogin: (employeeId: string, pin: string) => call<{sessionToken:string;employee:{id:string;name:string;department?:string;hasPhoto?:boolean};status?:string}>("employeeLogin",{employeeId,pin}),
  cashierLogin: (username: string, pin: string) => call<{sessionToken:string;cashier:{id:string;name:string;cafeteria?:string}}>("cashierLogin",{cashierId:username,pin}),
  adminLogin: (username: string, pin: string) => call<{sessionToken:string;name:string;role:string}>("adminLogin",{username,pin}),
  employeeStatus: (sessionToken: string) => call<{status:"AVAILABLE"|"REDEEMED"|"INELIGIBLE";message?:string}>("getMealStatus",{sessionToken}),
  issueQr: (sessionToken: string) => call<{qrPayload:string;expiresAt:string;ttlSeconds:number}>("issueMealQr",{sessionToken}),
  cashierPreview: (sessionToken: string, qrPayload: string) => call<{valid:boolean;employee:{id:string;name:string;department?:string;photoDataUrl?:string};cafeteriaName?:string}>("cashierPreviewQr",{sessionToken,qrPayload}),
  confirmMeal: (sessionToken: string, qrPayload: string) => call<{success:boolean;transactionId?:string;employeeName?:string;employeeId?:string;cafeteriaName?:string}>("confirmMeal",{sessionToken,qrPayload}),
  hrListEmployees: (sessionToken: string) => call<any[]>("hrListEmployees",{sessionToken}),
  hrImportEmployees: (sessionToken: string, items: any[]) => call<{added:number;updated:number;skipped:number;total:number}>("hrImportEmployees",{sessionToken,items}),
  hrUploadPhoto: (sessionToken: string, employeeId: string, dataUrl: string, fileName: string) => call("hrUploadPhoto",{sessionToken,employeeId,dataUrl,fileName}),
  hrRemovePhoto: (sessionToken: string, employeeId: string) => call("hrRemovePhoto",{sessionToken,employeeId}),
  hrListCashiers: (sessionToken: string) => call<any[]>("hrListCashiers",{sessionToken}),
  hrSaveCashier: (sessionToken: string, data: any) => call("hrSaveCashier",{sessionToken,data}),
  hrListCafeterias: (sessionToken: string) => call<any[]>("hrListCafeterias",{sessionToken}),
  hrSaveCafeteria: (sessionToken: string, data: any) => call("hrSaveCafeteria",{sessionToken,data}),
  hrListAdmins: (sessionToken: string) => call<any[]>("hrListAdmins",{sessionToken}),
  hrSaveAdmin: (sessionToken: string, data: any) => call("hrSaveAdmin",{sessionToken,data}),
  adminSetPin: (sessionToken: string, employeeId: string, pin: string) => call("adminSetPin",{sessionToken,employeeId,pin}),
  treasuryReport: (sessionToken: string, startDate: string, endDate: string, cafeteriaId = "") => call<any>("getTreasuryReport",{sessionToken,startDate,endDate,cafeteriaId}),
  logout: (sessionToken: string) => call("logout",{sessionToken})
};
