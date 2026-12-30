import { useEffect, useState } from "react";
import { Utensils, ShieldCheck, LogOut, QrCode, Clock3, CheckCircle2, RefreshCw, Smartphone, LockKeyhole, UserRound } from "lucide-react";
import { mealApi } from "./api";

type Employee = { id: string; name: string; department?: string; photoUrl?: string };
type Session = { token: string; employee: Employee };

export default function App() {
  const [employeeId, setEmployeeId] = useState("");
  const [pin, setPin] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<"AVAILABLE" | "REDEEMED" | "INELIGIBLE" | null>(null);
  const [message, setMessage] = useState("");
  const [qr, setQr] = useState<{ payload: string; expiresAt: string; ttl: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  useEffect(() => {
    if (!qr) return;
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((new Date(qr.expiresAt).getTime() - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds <= 0) setQr(null);
    }, 500);
    return () => window.clearInterval(timer);
  }, [qr]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMessage("");
    const result = await mealApi.login(employeeId.trim(), pin);
    setBusy(false);
    if (!result.ok) { setMessage(result.message); return; }
    setSession({ token: result.data.sessionToken, employee: result.data.employee });
    setPin("");
    await refreshStatus(result.data.sessionToken);
  }

  async function refreshStatus(token = session?.token) {
    if (!token) return;
    setBusy(true);
    const result = await mealApi.status(token);
    setBusy(false);
    if (!result.ok) { setMessage(result.message); return; }
    setStatus(result.data.status);
    setMessage(result.data.message || "");
    if (result.data.status !== "AVAILABLE") setQr(null);
  }

  async function showQr() {
    if (!session) return;
    setBusy(true); setMessage("");
    const result = await mealApi.qr(session.token);
    setBusy(false);
    if (!result.ok) { setMessage(result.message); return; }
    setQr({ payload: result.data.qrPayload, expiresAt: result.data.expiresAt, ttl: result.data.ttlSeconds });
    setRemaining(result.data.ttlSeconds);
  }

  async function logout() {
    if (session) await mealApi.logout(session.token);
    setSession(null); setStatus(null); setQr(null); setMessage("");
  }

  return <main className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-icon"><Utensils size={21}/></div><div><strong>وجبات الموظفين</strong><span>Employee Meal Portal</span></div></div>
      <div className="secure"><ShieldCheck size={16}/> بوابة آمنة</div>
    </header>

    {!session ? <section className="login-layout">
      <div className="hero-copy">
        <div className="eyebrow">EMPLOYEE SELF SERVICE</div>
        <h1>وجبتك اليومية،<br/><em>بخطوة واحدة.</em></h1>
        <p>سجّل دخولك لعرض استحقاق الوجبة وإظهار رمز الصرف الخاص بك.</p>
        <div className="trust-line"><LockKeyhole size={16}/> بياناتك محمية ولا يتم حفظ PIN على هذا الجهاز.</div>
      </div>
      <form className="panel login-card" onSubmit={login}>
        <div className="panel-heading"><div className="round-icon"><UserRound/></div><div><h2>تسجيل دخول الموظف</h2><p>استخدم رقمك الوظيفي والرقم السري.</p></div></div>
        <label>الرقم الوظيفي</label>
        <input inputMode="numeric" autoComplete="username" value={employeeId} onChange={e=>setEmployeeId(e.target.value)} placeholder="أدخل الرقم الوظيفي" required/>
        <label>PIN الشخصي</label>
        <input inputMode="numeric" type="password" autoComplete="current-password" value={pin} onChange={e=>setPin(e.target.value)} placeholder="أدخل PIN" required/>
        {message && <div className="alert error">{message}</div>}
        <button className="primary" disabled={busy}>{busy ? "جارٍ التحقق..." : "دخول إلى حسابي"}</button>
        <div className="form-foot"><ShieldCheck size={15}/> الدخول مخصص لموظفي الشركة فقط</div>
      </form>
    </section> : <section className="dashboard">
      <div className="welcome-row">
        <div><div className="eyebrow">EMPLOYEE DASHBOARD</div><h1>أهلاً، {session.employee.name}</h1><p>{session.employee.department || "بوابة خدمات الموظفين"} · رقم {session.employee.id}</p></div>
        <button className="ghost" onClick={logout}><LogOut size={17}/> خروج</button>
      </div>
      <div className="dashboard-grid">
        <article className="panel profile-card">
          <div className="avatar">{session.employee.photoUrl ? <img src={session.employee.photoUrl} alt="صورة الموظف"/> : <UserRound size={34}/>}</div>
          <div><h3>{session.employee.name}</h3><p>الرقم الوظيفي: {session.employee.id}</p></div>
          <span className="verified"><ShieldCheck size={15}/> حساب موثق</span>
        </article>
        <article className="panel entitlement">
          <div className="section-title"><div><span className="eyebrow">TODAY'S MEAL</span><h2>استحقاق الوجبة</h2></div><div className="meal-icon"><Utensils/></div></div>
          <div className="status-line">{status === "AVAILABLE" ? <><span className="dot green"/> متاحة للصرف</> : status === "REDEEMED" ? <><span className="dot red"/> تم صرف وجبة اليوم</> : <><span className="dot amber"/> غير مستحق حاليًا</>}</div>
          <p className="muted">{status === "AVAILABLE" ? "يمكنك التوجه إلى الكافتيريا وإظهار رمز الصرف للكاشير." : status === "REDEEMED" ? "تم تسجيل عملية الصرف لهذا اليوم. يتجدد الاستحقاق في اليوم التالي." : "يرجى مراجعة إدارة الموارد البشرية لمعرفة حالة الاستحقاق."}</p>
          {status === "AVAILABLE" && <button className="primary" onClick={showQr} disabled={busy}><QrCode size={19}/> {busy ? "جارٍ تجهيز الرمز..." : "إظهار QR لصرف الوجبة"}</button>}
          <button className="refresh" onClick={()=>refreshStatus()} disabled={busy}><RefreshCw size={15}/> تحديث حالة الاستحقاق</button>
        </article>
        {qr && <article className="panel qr-panel">
          <div className="qr-title"><div><span className="eyebrow">ONE-TIME PASS</span><h2>رمز صرف الوجبة</h2></div><span className="live"><span className="dot green"/> نشط</span></div>
          <div className="qr-placeholder"><QrCode size={112}/><span>يتم عرض QR الفعلي بعد ربط خدمة الإصدار</span></div>
          <div className="timer"><Clock3 size={17}/> صالح لمدة <strong>{remaining}</strong> ثانية</div>
          <p className="muted small">لا تشارك الرمز مع أي شخص. الرمز مؤقت ومخصص لحسابك.</p>
        </article>}
      </div>
      {message && <div className="alert error">{message}</div>}
    </section>}

    <footer><span>© {new Date().getFullYear()} Meal Management</span><span><ShieldCheck size={14}/> نظام الوجبات الداخلي</span></footer>
    {installPrompt && <button className="install-fab" onClick={async()=>{await installPrompt.prompt();setInstallPrompt(null)}}><Smartphone size={18}/> تثبيت التطبيق</button>}
  </main>;
}