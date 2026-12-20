import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { logout } from "@/app/login/actions";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) redirect("/login");

  const adminSupabase = createAdminClient();
  const { data: role } = await adminSupabase
    .from("admin_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!role || !["super_admin", "admin"].includes(role.role)) {
    redirect("/login?error=inactive");
  }

  const { count: dealerCount } = await adminSupabase
    .from("dealers")
    .select("*", { count: "exact", head: true });
  const { count: activeCount } = await adminSupabase
    .from("dealers")
    .select("*", { count: "exact", head: true })
    .eq("is_active", true);
  const { count: vehicleCount } = await adminSupabase
    .from("vehicles")
    .select("*", { count: "exact", head: true });

  return (
    <main dir="rtl" style={{ minHeight: "100vh", background: "#f4f6f8", padding: 24, fontFamily: "Arial,sans-serif", color: "#17243a" }}>
      <div style={{ maxWidth: 1050, margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 30 }}>
          <div><Link href="/" style={{ color: "#17243a", textDecoration: "none", fontWeight: 800, fontSize: 22 }}>AutoPro <span style={{ color: "#8ca91c" }}>DZ</span></Link><p style={{ color: "#667085", margin: "8px 0 0" }}>لوحة إدارة المنصة — صلاحية {role.role}</p></div>
          <form action={logout}><button style={{ padding: "10px 16px", border: "1px solid #d0d5dd", borderRadius: 8, background: "white", cursor: "pointer" }}>تسجيل الخروج</button></form>
        </header>
        <h1 style={{ fontSize: 28, marginBottom: 8 }}>مرحباً بك في لوحة المدير</h1>
        <p style={{ color: "#667085", marginBottom: 24 }}>تم التحقق من هويتك وصلاحيتك من قاعدة البيانات.</p>
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 14 }}>
          {[["كل المعارض", dealerCount ?? 0], ["المعارض النشطة", activeCount ?? 0], ["إعلانات السيارات", vehicleCount ?? 0]].map(([label, value]) => (
            <article key={label} style={{ background: "white", border: "1px solid #e5e9ef", borderRadius: 13, padding: 22 }}>
              <p style={{ color: "#667085", margin: 0 }}>{label}</p><strong style={{ display: "block", fontSize: 32, marginTop: 10 }}>{value}</strong>
            </article>
          ))}
        </section>
        <section style={{ marginTop: 22, background: "white", border: "1px solid #e5e9ef", borderRadius: 13, padding: 22 }}>
          <h2 style={{ marginTop: 0, fontSize: 19 }}>الخطوة التالية</h2>
          <p style={{ color: "#667085", lineHeight: 1.9, marginBottom: 0 }}>تم تجهيز أساس تسجيل الدخول والتحقق من صلاحيات المدير. سنضيف في الخطوة التالية إنشاء حسابات المعارض وإدارة تفعيلها واشتراكاتها.</p>
        </section>
      </div>
    </main>
  );
}
