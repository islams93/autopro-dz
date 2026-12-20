import Link from "next/link";
import { login } from "./actions";

const messages: Record<string, string> = {
  missing: "أدخل البريد الإلكتروني وكلمة المرور.",
  invalid: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  inactive: "الحساب غير مفعّل. يرجى التواصل مع إدارة AutoPro DZ.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const error = params.error ? messages[params.error] : undefined;

  return (
    <main dir="rtl" style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f4f6f8", padding: 20, fontFamily: "Arial,sans-serif" }}>
      <section style={{ width: "100%", maxWidth: 420, background: "white", border: "1px solid #e5e9ef", borderRadius: 18, padding: 30, boxShadow: "0 18px 55px #14243a12" }}>
        <Link href="/" style={{ color: "#17243a", textDecoration: "none", fontSize: 23, fontWeight: 800 }}>AutoPro <span style={{ color: "#8ca91c" }}>DZ</span></Link>
        <h1 style={{ color: "#17243a", fontSize: 25, margin: "28px 0 8px" }}>تسجيل الدخول</h1>
        <p style={{ color: "#6b7280", lineHeight: 1.8, marginTop: 0 }}>فضاء إدارة المنصة والمعارض المعتمدة.</p>
        {error && <p role="alert" style={{ background: "#fff1f0", color: "#b42318", padding: 12, borderRadius: 8 }}>{error}</p>}
        <form action={login} style={{ display: "grid", gap: 13, marginTop: 22 }}>
          <label style={{ display: "grid", gap: 7, color: "#344054", fontSize: 14 }}>البريد الإلكتروني
            <input name="email" type="email" autoComplete="username" required style={{ padding: 13, border: "1px solid #d0d5dd", borderRadius: 8, fontSize: 16 }} />
          </label>
          <label style={{ display: "grid", gap: 7, color: "#344054", fontSize: 14 }}>كلمة المرور
            <input name="password" type="password" autoComplete="current-password" required style={{ padding: 13, border: "1px solid #d0d5dd", borderRadius: 8, fontSize: 16 }} />
          </label>
          <button type="submit" style={{ padding: 14, border: 0, borderRadius: 8, background: "#14243a", color: "white", fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 8 }}>دخول آمن</button>
        </form>
        <Link href="/" style={{ display: "block", textAlign: "center", color: "#667085", marginTop: 22, fontSize: 13 }}>العودة إلى الموقع</Link>
      </section>
    </main>
  );
}
