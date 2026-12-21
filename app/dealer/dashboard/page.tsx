import { redirect } from "next/navigation";
import Link from "next/link";
import VehicleImages from "./VehicleImages";
import DealerSiteSettings from "./DealerSiteSettings";
import VehicleEditForm from "./VehicleEditForm";
import VehicleLocationFields from "./VehicleLocationFields";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/login/actions";
import { addVehicle, deleteVehicle, updateDealerProfile, updateDealerSiteSettings, updateLeadStatus, updateVehicle, updateVehicleStatus } from "./actions";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ ok?: string; error?: string }> };

const errors: Record<string,string> = {
  dealer: "لم يتم العثور على بيانات المعرض.",
  inactive: "حساب المعرض غير نشط. تواصل مع الإدارة.",
  vehicle: "تعذر إضافة السيارة. تحقق من البيانات.",
  update: "تعذر حفظ تعديل السيارة. تحقق من البيانات والولاية والبلدية.",
  profile: "تعذر حفظ بيانات المعرض.",
  site: "تعذر حفظ إعدادات الموقع.",
  site_app: "رابط التطبيق غير صالح. استخدم رابطاً يبدأ بـ https:// أو http://.",
  site_maps: "رابط الخرائط غير صالح. استخدم رابط مشاركة من Google Maps أو Apple Maps.",
  site_instagram: "رابط Instagram غير صالح. أدخل رابطاً كاملاً يبدأ بـ https://www.instagram.com/.",
  site_facebook: "رابط Facebook غير صالح. أدخل رابطاً كاملاً يبدأ بـ https://www.facebook.com/.",
  site_tiktok: "رابط TikTok غير صالح. أدخل رابطاً كاملاً يبدأ بـ https://www.tiktok.com/.",
  site_theme: "تعذر حفظ الألوان. أعد اختيار الألوان ثم حاول مجدداً.",
  site_name: "اسم الموقع طويل جداً؛ اختصره إلى 100 حرف أو أقل.",
  site_logo: "تعذر اعتماد الشعار. ارفع الشعار من زر «رفع شعار» داخل إعدادات الموقع ثم أعد الحفظ.",
  site_save: "فشل حفظ الإعدادات في قاعدة البيانات. حاول مرة أخرى، وإذا تكرر الخطأ أبلغنا.",
  status: "تعذر تحديث حالة الإعلان.",
  delete: "تعذر حذف الإعلان.",
  lead: "تعذر تحديث حالة الطلب.",
};

const input = { width: "100%", boxSizing: "border-box" as const, padding: 11, border: "1px solid #d0d5dd", borderRadius: 8, fontSize: 15 };
const button = { padding: "11px 16px", border: 0, borderRadius: 8, background: "#263d63", color: "white", cursor: "pointer", fontWeight: 700 };

export default async function DealerDashboard({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");

  const { data: dealer } = await supabase.from("dealers").select("*").eq("owner_id", auth.user.id).maybeSingle();
  if (!dealer) redirect("/login?error=dealer");
  if (!dealer.is_active) redirect("/login?error=inactive");

  const [{ data: vehicles }, { data: leads }] = await Promise.all([
    supabase.from("vehicles").select("*").eq("dealer_id", dealer.id).order("created_at", { ascending: false }),
    supabase.from("leads").select("id,vehicle_id,customer_name,customer_phone,message,status,created_at,vehicles(brand,model,year)").eq("dealer_id", dealer.id).order("created_at", { ascending: false }),
  ]);
  const vehicleIds = (vehicles ?? []).map((vehicle) => vehicle.id);
  const { data: vehicleImages } = vehicleIds.length
    ? await supabase.from("vehicle_images").select("id,vehicle_id,image_url,sort_order").in("vehicle_id", vehicleIds).order("sort_order")
    : { data: [] };

  return (
    <main dir="rtl" style={{ minHeight: "100vh", background: "#f4f6f8", padding: 18, fontFamily: "Arial,sans-serif", color: "#17243a" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 24 }}>
          <div><Link href="/" style={{ color: "#17243a", textDecoration: "none", fontWeight: 800, fontSize: 22 }}>AutoPro <span style={{ color: "#8ca91c" }}>DZ</span></Link><p style={{ color: "#667085", margin: "7px 0" }}>لوحة المعرض: {dealer.name}</p></div>
          <form action={logout}><button style={{ ...button, background: "white", color: "#344054", border: "1px solid #d0d5dd" }}>تسجيل الخروج</button></form>
        </header>
        <h1 style={{ fontSize: 27 }}>إدارة المعرض</h1>
        <p style={{ color: "#667085" }}>أضف سياراتك وتابع الإعلانات وطلبات الزبائن من مكان واحد.</p>
        {params.ok && <p role="status" style={{ background: "#e8f7ed", color: "#176b36", padding: 12, borderRadius: 8 }}>تم حفظ التغييرات بنجاح.</p>}
        {params.error && <p role="alert" style={{ background: "#fff0f0", color: "#a12626", padding: 12, borderRadius: 8 }}>{errors[params.error] ?? "حدث خطأ. راجع البيانات وحاول مجدداً."}</p>}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, margin: "18px 0" }}>
          {[[ "كل السيارات", vehicles?.length ?? 0 ], [ "منشورة", vehicles?.filter(v => v.status === "published").length ?? 0 ], [ "طلبات الزبائن", leads?.length ?? 0 ]].map(([label,value]) => <article key={label} style={{ background: "white", border: "1px solid #e5e9ef", borderRadius: 12, padding: 18 }}><p style={{ color: "#667085", margin: 0 }}>{label}</p><strong style={{ display: "block", fontSize: 29, marginTop: 8 }}>{value}</strong></article>)}
        </section>
        <section style={{ background: "white", border: "1px solid #e5e9ef", borderRadius: 12, padding: 18, marginTop: 16 }}>
          <h2 style={{ marginTop: 0 }}>بيانات المعرض</h2>
          <form action={updateDealerProfile} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
            <label>اسم المعرض<input name="name" required defaultValue={dealer.name} style={input}/></label>
            <label>رقم الهاتف<input name="phone" required defaultValue={dealer.phone} placeholder="0550123456 أو +213..." style={input}/></label>
            <label style={{ gridColumn: "1 / -1" }}>العنوان<input name="address" defaultValue={dealer.address ?? ""} style={input}/></label>
            <label style={{ gridColumn: "1 / -1" }}>نبذة عن المعرض<textarea name="description" defaultValue={dealer.description ?? ""} rows={3} style={input}/></label>
            <div><button style={button}>حفظ بيانات المعرض</button></div>
          </form>
        </section>
        <section style={{ background: "white", border: "1px solid #e5e9ef", borderRadius: 12, padding: 18, marginTop: 16 }}>
          <h2 style={{ marginTop: 0 }}>موقع المعرض المستقل</h2>
          <p style={{ color: "#667085", marginTop: 0 }}>خصص اسم موقعك وشعاره وأضف رابط تطبيقك، ثم شارك رابط المعرض مع زبائنك.</p>
          <DealerSiteSettings
            dealerId={dealer.id}
            siteName={dealer.site_name ?? ""}
            appUrl={dealer.app_url ?? ""}
            logoUrl={dealer.logo_url ?? ""}
            mapsUrl={dealer.maps_url ?? ""}
            instagramUrl={dealer.instagram_url ?? ""}
            facebookUrl={dealer.facebook_url ?? ""}
            tiktokUrl={dealer.tiktok_url ?? ""}
            theme={dealer.site_theme ?? { primary: "#17324d", accent: "#d7a84b", background: "#f4f6f8", text: "#17243a" }}
            siteUrl={`${process.env.NEXT_PUBLIC_SITE_URL || "https://autopro-dz.onrender.com"}/d/${dealer.slug}`}
            action={updateDealerSiteSettings}
          />
        </section>
        <section style={{ background: "white", border: "1px solid #e5e9ef", borderRadius: 12, padding: 18, marginTop: 16 }}>
          <h2 style={{ marginTop: 0 }}>إضافة سيارة</h2>
          <form action={addVehicle} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12 }}>
            <label>الماركة<input name="brand" required maxLength={60} placeholder="Renault" style={input}/></label>
            <label>الطراز<input name="model" required maxLength={80} placeholder="Clio" style={input}/></label>
            <label>السنة<input name="year" type="number" required min="1950" max="2100" style={input}/></label>
            <label>السعر بالدينار<input name="price_dzd" type="number" required min="0" style={input}/></label>
            <label>المسافة (كم)<input name="mileage_km" type="number" min="0" defaultValue="0" style={input}/></label>
            <label>الصنف<select name="category" style={input}><option value="Berline">Berline</option><option value="SUV">SUV</option><option value="Citadine">Citadine</option><option value="Utilitaire">Utilitaire</option><option value="Pickup">Pickup</option><option value="other">أخرى</option></select></label>
            <label>الوقود<select name="fuel" style={input}><option value="essence">بنزين</option><option value="diesel">ديزل</option><option value="gpl">غاز GPL</option><option value="hybrid">هجين</option><option value="electric">كهرباء</option></select></label>
            <label>ناقل الحركة<select name="transmission" style={input}><option value="manual">يدوي</option><option value="automatic">أوتوماتيكي</option></select></label>
            <label>الحالة<select name="condition" style={input}><option value="used">مستعملة</option><option value="new">جديدة</option></select></label>
            <VehicleLocationFields />
            <label style={{ gridColumn: "1 / -1" }}>الوصف<textarea name="description" rows={3} style={input}/></label>
            <div><button style={button}>إضافة السيارة كمسودة</button></div>
          </form>

        </section>
        <section style={{ background: "white", border: "1px solid #e5e9ef", borderRadius: 12, padding: 18, marginTop: 16 }}>
          <h2 style={{ marginTop: 0 }}>سيارات المعرض ({vehicles?.length ?? 0})</h2>
          {!vehicles?.length ? <p style={{ color: "#667085" }}>لم تضف أي سيارة بعد.</p> : <div style={{ display: "grid", gap: 12 }}>{vehicles.map(v => <article key={v.id} style={{ border: "1px solid #e5e9ef", borderRadius: 10, padding: 14, display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}><div><strong>{v.brand} {v.model} — {v.year}</strong><p style={{ margin: "6px 0", color: "#667085" }}>{Number(v.price_dzd).toLocaleString("fr-DZ")} دج · {Number(v.mileage_km).toLocaleString("fr-DZ")} كم · {v.status}</p></div><div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><form action={updateVehicleStatus}><input type="hidden" name="vehicle_id" value={v.id}/><input type="hidden" name="status" value={v.status === "published" ? "draft" : "published"}/><button style={button}>{v.status === "published" ? "إخفاء الإعلان" : "نشر الإعلان"}</button></form><form action={deleteVehicle}><input type="hidden" name="vehicle_id" value={v.id}/><button style={{ ...button, background: "#fff0f0", color: "#a12626" }}>حذف</button></form></div><VehicleEditForm vehicle={{ id: v.id, brand: v.brand, model: v.model, year: v.year, price_dzd: v.price_dzd, mileage_km: v.mileage_km, category: v.category, fuel: v.fuel, transmission: v.transmission, condition: v.condition, description: v.description, wilaya_id: v.wilaya_id, commune_id: v.commune_id }} action={updateVehicle}/><VehicleImages dealerId={dealer.id} vehicleId={v.id} initialImages={(vehicleImages ?? []).filter((image) => image.vehicle_id === v.id).map((image) => ({ id: image.id, image_url: image.image_url, sort_order: image.sort_order }))}/></article>)}</div>}
        </section>
        <section style={{ background: "white", border: "1px solid #e5e9ef", borderRadius: 12, padding: 18, marginTop: 16 }}>
          <h2 style={{ marginTop: 0 }}>طلبات الزبائن ({leads?.length ?? 0})</h2>
          {!leads?.length ? <p style={{ color: "#667085" }}>لا توجد طلبات حتى الآن.</p> : <div style={{ display: "grid", gap: 12 }}>{leads.map((lead) => <article key={lead.id} style={{ border: "1px solid #e5e9ef", borderRadius: 10, padding: 14 }}><strong>{lead.customer_name}</strong><p style={{ margin: "6px 0", color: "#667085" }}>{lead.customer_phone} · {lead.vehicles?.[0]?.brand ?? ""} {lead.vehicles?.[0]?.model ?? ""} · {lead.status}</p>{lead.message && <p>{lead.message}</p>}<div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}><a href={"tel:" + lead.customer_phone} style={{ ...button, display: "inline-block", textDecoration: "none" }}>اتصال بالزبون</a><a href={"https://wa.me/" + lead.customer_phone.replace(/\D/g, "").replace(/^0/, "213")} target="_blank" rel="noopener noreferrer" style={{ ...button, display: "inline-block", textDecoration: "none", background: "#16834a" }}>WhatsApp</a></div><form action={updateLeadStatus} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}><input type="hidden" name="lead_id" value={lead.id}/><select name="status" defaultValue={lead.status} style={{ ...input, width: "auto" }}><option value="new">جديد</option><option value="contacted">تم التواصل</option><option value="closed">مغلق</option></select><button style={button}>تحديث الطلب</button></form></article>)}</div>}
        </section>
      </div>
    </main>
  );
}
