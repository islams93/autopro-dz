import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const money = (value: number) =>
  new Intl.NumberFormat("fr-DZ").format(value) + " دج";

export default async function DealerPublicSite({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: dealer, error: dealerError } = await supabase
    .from("dealers")
    .select("id,name,phone,address,description,logo_url,slug,site_name,app_url,is_active")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (dealerError || !dealer) notFound();

  // Public dealer sites deliberately do not depend on subscription status.
  // Only published vehicles belonging to this active dealer are displayed.
  const { data: vehicles, error: vehiclesError } = await supabase
    .from("vehicles")
    .select("id,brand,model,year,price_dzd,mileage_km,fuel,transmission,condition,description,wilayas(name_ar),communes(name_ar),vehicle_images(id,image_url,sort_order)")
    .eq("dealer_id", dealer.id)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (vehiclesError) {
    console.error("Dealer public site vehicles query failed:", vehiclesError.message);
  }

  const publishedVehicles = vehicles ?? [];
  const phoneDigits = (dealer.phone ?? "").replace(/\\D/g, "");
  const whatsappNumber = phoneDigits.startsWith("0")
    ? "213" + phoneDigits.slice(1)
    : phoneDigits;
  const siteName = dealer.site_name?.trim() || dealer.name || "معرض سيارات";
  const appUrl =
    dealer.app_url && /^https?:\/\//i.test(dealer.app_url)
      ? dealer.app_url
      : null;

  return (
    <main dir="rtl" style={{ minHeight: "100vh", background: "#f5f7fa", color: "#17243a", fontFamily: "Arial,sans-serif" }}>
      <header style={{ background: "#14243b", color: "white", padding: "18px 16px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {dealer.logo_url ? (
              <img src={dealer.logo_url} alt={siteName} style={{ width: 54, height: 54, borderRadius: 12, objectFit: "contain", background: "white" }} />
            ) : (
              <div style={{ width: 54, height: 54, borderRadius: 12, display: "grid", placeItems: "center", background: "#263d5c", fontSize: 23, fontWeight: 800 }}>🚘</div>
            )}
            <div>
              <h1 style={{ margin: 0, fontSize: 23 }}>{siteName}</h1>
              <p style={{ margin: "5px 0 0", color: "#cbd5e1", fontSize: 13 }}>الموقع الرسمي للمعرض</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
            {dealer.phone && <a href={`tel:${dealer.phone}`} style={{ color: "#14243b", background: "white", borderRadius: 8, padding: "10px 14px", textDecoration: "none", fontWeight: 700 }}>اتصل بنا</a>}
            {appUrl && <a href={appUrl} target="_blank" rel="noopener noreferrer" style={{ color: "white", background: "#28734d", borderRadius: 8, padding: "10px 14px", textDecoration: "none", fontWeight: 700 }}>تحميل التطبيق</a>}
          </div>
        </div>
      </header>

      <section style={{ background: "linear-gradient(120deg,#203b5d,#14243b)", color: "white", padding: "42px 16px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <span style={{ color: "#b9d27b", fontWeight: 700 }}>مرحباً بكم</span>
          <h2 style={{ fontSize: 30, margin: "10px 0" }}>اكتشفوا سيارات {siteName}</h2>
          <p style={{ maxWidth: 680, color: "#d7e0eb", lineHeight: 1.9, margin: 0 }}>
            {dealer.description?.trim() || "تصفحوا السيارات المتوفرة لدينا وتواصلوا معنا مباشرة للاستفسار أو طلب المعلومات."}
          </p>
          {dealer.address && <p style={{ color: "#d7e0eb", margin: "14px 0 0" }}>📍 {dealer.address}</p>}
        </div>
      </section>

      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "30px 16px 56px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 20 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 25 }}>سياراتنا المعروضة</h2>
            <p style={{ color: "#667085", margin: "6px 0 0" }}>السيارات المنشورة لدى المعرض</p>
          </div>
          <span style={{ background: "white", border: "1px solid #e1e7ef", borderRadius: 20, padding: "8px 13px", fontWeight: 700 }}>{publishedVehicles.length} سيارة</span>
        </div>

        {publishedVehicles.length === 0 ? (
          <div style={{ background: "white", border: "1px solid #e1e7ef", borderRadius: 14, padding: 30, textAlign: "center", color: "#667085" }}>
            لا توجد سيارات منشورة حالياً. يرجى زيارتنا لاحقاً.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(245px,1fr))", gap: 18 }}>
            {publishedVehicles.map((vehicle) => {
              const images = (vehicle.vehicle_images ?? [])
                .filter((image: { image_url: string | null }) => image.image_url)
                .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order);
              const imageUrl = images[0]?.image_url || "/car-placeholder.svg";
              const commune = Array.isArray(vehicle.communes) ? vehicle.communes[0] : vehicle.communes;
              const wilaya = Array.isArray(vehicle.wilayas) ? vehicle.wilayas[0] : vehicle.wilayas;
              const location = [commune?.name_ar, wilaya?.name_ar].filter(Boolean).join("، ");
              return (
                <article key={vehicle.id} style={{ overflow: "hidden", background: "white", border: "1px solid #e1e7ef", borderRadius: 14, boxShadow: "0 4px 16px rgba(16,24,40,.04)" }}>
                  <Link href={`/vehicles/${vehicle.id}`} style={{ color: "inherit", textDecoration: "none" }}>
                    <div style={{ height: 190, background: "#e9edf2" }}>
                      <img src={imageUrl} alt={`${vehicle.brand} ${vehicle.model}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                    <div style={{ padding: 16 }}>
                      <h3 style={{ margin: "0 0 9px", fontSize: 19 }}>{vehicle.brand} {vehicle.model} {vehicle.year ?? ""}</h3>
                      <strong style={{ color: "#1d5b43", fontSize: 20 }}>{money(Number(vehicle.price_dzd) || 0)}</strong>
                      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", color: "#667085", fontSize: 13, marginTop: 12 }}>
                        {vehicle.mileage_km != null && <span>{new Intl.NumberFormat("fr-DZ").format(vehicle.mileage_km)} كم</span>}
                        {vehicle.fuel && <span>{vehicle.fuel}</span>}
                        {vehicle.transmission && <span>{vehicle.transmission}</span>}
                      </div>
                      {location && <p style={{ color: "#667085", fontSize: 13, margin: "11px 0 0" }}>📍 {location}</p>}
                      <span style={{ display: "block", textAlign: "center", marginTop: 16, padding: 10, borderRadius: 8, background: "#203b5d", color: "white", fontWeight: 700 }}>عرض تفاصيل السيارة</span>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <footer style={{ background: "#14243b", color: "#d7e0eb", padding: "24px 16px", textAlign: "center" }}>
        <strong style={{ color: "white" }}>{siteName}</strong>
        {dealer.phone && <p style={{ margin: "9px 0" }}>للتواصل: <a href={`tel:${dealer.phone}`} style={{ color: "white" }}>{dealer.phone}</a></p>}
        {dealer.address && <p style={{ margin: "7px 0" }}>{dealer.address}</p>}
        {dealer.phone && whatsappNumber && <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", marginTop: 8, color: "white", background: "#16834a", padding: "10px 16px", borderRadius: 8, textDecoration: "none" }}>تواصل عبر WhatsApp</a>}
        <p style={{ fontSize: 12, color: "#98a8bc", margin: "18px 0 0" }}>© {new Date().getFullYear()} {siteName}</p>
      </footer>
    </main>
  );
}
