import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { logout } from "@/app/login/actions";
import { createDealer, setDealerActive } from "./actions";

export const dynamic = "force-dynamic";

type AdminPageProps = {
  searchParams: Promise<{ created?: string; updated?: string; error?: string }>;
};

const errorMessages: Record<string, string> = {
  missing: "يرجى إدخال جميع البيانات، وكلمة المرور يجب أن تكون 8 أحرف على الأقل.",
  phone: "رقم الهاتف غير صحيح. أدخل رقماً جزائرياً يبدأ بـ 05 أو 06 أو 07 أو +213.",
  "create-user": "تعذر إنشاء حساب الدخول. تحقق من البريد الإلكتروني وأنه غير مستخدم.",
  "create-dealer": "تم إلغاء إنشاء الحساب بسبب تعذر حفظ بيانات المعرض.",
  "dealer-id": "معرّف المعرض غير صالح.",
  "update-dealer": "تعذر تحديث حالة المعرض.",
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) redirect("/login");

  const adminSupabase = createAdminClient();
  const { data: role } = await adminSupabase.from("admin_roles").select("role").eq("user_id", user.id).maybeSingle();
  if (!role || !["super_admin", "admin"].includes(role.role)) redirect("/login?error=inactive");

  const [
    { count: dealerCount },
    { count: activeCount },
    { count: vehicleCount },
    { data: dealers },
  ] = await Promise.all([
    adminSupabase.from("dealers").select("*", { count: "exact", head: true }),
    adminSupabase.from("dealers").select("*", { count: "exact", head: true }).eq("is_active", true),
    adminSupabase.from("vehicles").select("*", { count: "exact", head: true }),
    adminSupabase.from("dealers").select("id,name,phone,is_active,created_at").order("created_at", { ascending: false }),
  ]);

  return (
    <main dir="rtl" style={{ minHeight: "100vh", background: "#f4f6f8", padding: 24, fontFamily: "Arial,sans-serif", color: "#17243a" }}>
      <div style={{ maxWidth: 1050, margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 30 }}>
          <div><Link href="/" style={{ color: "#17243a", textDecoration: "none", fontWeight: 800, fontSize: 22 }}>AutoPro <span style={{ color: "#8ca91c" }}>DZ</span></Link><p style={{ color: "#667085", margin: "8px 0 0" }}>لوحة إدارة المنصة — صلاحية {role.role}</p></div>
          <form action={logout}><button style={{ padding: "10px 16px", border: "1px solid #d0d5dd", borderRadius: 8, background: "white", cursor: "pointer" }}>تسجيل الخروج</button></form>
        </header>
        <h1 style={{ fontSize: 28, marginBottom: 8 }}>مرحباً بك في لوحة المدير</h1>
        <p style={{ color: "#667085", marginBottom: 24 }}>تم التحقق من هويتك وصلاحيتك من قاعدة البيانات.</p>
        {params.created && <p role="status" style={{ background: "#e8f7ed", color: "#176b36", padding: 12, borderRadius: 8 }}>تم إنشاء حساب المعرض بنجاح. الحساب غير نشط حتى تقوم بتفعيله.</p>}
        {params.updated && <p role="status" style={{ background: "#e8f7ed", color: "#176b36", padding: 12, borderRadius: 8 }}>تم تحديث حالة المعرض.</p>}
        {params.error && <p role="alert" style={{ background: "#fff0f0", color: "#a12626", padding: 12, borderRadius: 8 }}>{errorMessages[params.error] ?? "حدث خطأ. حاول مرة أخرى."}</p>}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 14 }}>
          {[[ "كل المعارض", dealerCount ?? 0 ], [ "المعارض النشطة", activeCount ?? 0 ], [ "إعلانات السيارات", vehicleCount ?? 0 ]].map(([label, value]) => (
            <article key={label} style={{ background: "white", border: "1px solid #e5e9ef", borderRadius: 13, padding: 22 }}>
              <p style={{ color: "#667085", margin: 0 }}>{label}</p><strong style={{ display: "block", fontSize: 32, marginTop: 10 }}>{value}</strong>
            </article>
          ))}
        </section>
        <section style={{ marginTop: 22, background: "white", border: "1px solid #e5e9ef", borderRadius: 13, padding: 22 }}>
          <h2 style={{ marginTop: 0, fontSize: 20 }}>إنشاء حساب معرض جديد</h2>
          <p style={{ color: "#667085", lineHeight: 1.8 }}>أنشئ بيانات الدخول بنفسك، ثم سلّم البريد وكلمة المرور المؤقتة لصاحب المعرض. سيبقى الحساب غير نشط إلى أن تفعّله.</p>
          <form action={createDealer} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
            <label style={{ display: "grid", gap: 6 }}>اسم المعرض<input name="name" required maxLength={120} placeholder="مثال: معرض الأمل" style={inputStyle} /></label>
            <label style={{ display: "grid", gap: 6 }}>البريد الإلكتروني<input name="email" type="email" required placeholder="dealer@example.com" style={inputStyle} /></label>
            <label style={{ display: "grid", gap: 6 }}>رقم الهاتف<input name="phone" required placeholder="0550123456" style={inputStyle} /></label>
            <label style={{ display: "grid", gap: 6 }}>كلمة المرور المؤقتة<input name="password" type="password" required minLength={8} autoComplete="new-password" style={inputStyle} /></label>
            <div style={{ gridColumn: "1 / -1" }}><button type="submit" style={primaryButton}>إنشاء الحساب</button></div>
          </form>
        </section>
        <section style={{ marginTop: 22, background: "white", border: "1px solid #e5e9ef", borderRadius: 13, padding: 22 }}>
          <h2 style={{ marginTop: 0, fontSize: 20 }}>إدارة المعارض ({dealers?.length ?? 0})</h2>
          {!dealers?.length ? <p style={{ color: "#667085" }}>لم تتم إضافة أي معرض بعد.</p> : (
            <div style={{ display: "grid", gap: 12 }}>
              {dealers.map((dealer) => (
                <article key={dealer.id} style={{ border: "1px solid #e5e9ef", borderRadius: 10, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <div><strong>{dealer.name}</strong><p style={{ color: "#667085", margin: "6px 0" }}>{dealer.phone}</p><span style={{ color: dealer.is_active ? "#16803c" : "#a15c00", fontSize: 13 }}>{dealer.is_active ? "نشط" : "غير نشط"}</span></div>
                  <form action={setDealerActive}>
                    <input type="hidden" name="dealer_id" value={dealer.id} />
                    <input type="hidden" name="active" value={dealer.is_active ? "false" : "true"} />
                    <button type="submit" style={dealer.is_active ? secondaryButton : primaryButton}>{dealer.is_active ? "إيقاف المعرض" : "تفعيل المعرض"}</button>
                  </form>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

const inputStyle = { width: "100%", boxSizing: "border-box" as const, padding: "12px", border: "1px solid #d0d5dd", borderRadius: 8, fontSize: 15 };
const primaryButton = { padding: "11px 18px", border: 0, borderRadius: 8, background: "#263d63", color: "white", cursor: "pointer", fontWeight: 700 };
const secondaryButton = { padding: "11px 18px", border: "1px solid #d0d5dd", borderRadius: 8, background: "white", color: "#344054", cursor: "pointer", fontWeight: 700 };
