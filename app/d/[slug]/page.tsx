import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };
type Theme = { primary: string; accent: string; background: string; text: string };

const defaultTheme: Theme = {
  primary: "#17324d", accent: "#d7a84b", background: "#f4f6f8", text: "#17243a",
};
const money = (value: number) => new Intl.NumberFormat("fr-DZ").format(value) + " دج";
const safeTheme = (value: unknown): Theme => {
  if (!value || typeof value !== "object") return defaultTheme;
  const candidate = value as Record<string, unknown>;
  const valid = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v);
  return {
    primary: valid(candidate.primary) ? candidate.primary : defaultTheme.primary,
    accent: valid(candidate.accent) ? candidate.accent : defaultTheme.accent,
    background: valid(candidate.background) ? candidate.background : defaultTheme.background,
    text: valid(candidate.text) ? candidate.text : defaultTheme.text,
  };
};

export default async function DealerPublicSite({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: dealer, error: dealerError } = await supabase
    .from("dealers")
    .select("id,name,phone,address,description,logo_url,slug,site_name,app_url,is_active,maps_url,site_theme,instagram_url,facebook_url,tiktok_url")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (dealerError || !dealer) notFound();

  // Public dealer sites deliberately do not depend on subscription status.
  const { data: vehicles, error: vehiclesError } = await supabase
    .from("vehicles")
    .select("id,brand,model,year,price_dzd,mileage_km,fuel,transmission,condition,description,wilayas(name_ar),communes(name_ar),vehicle_images(id,image_url,sort_order)")
    .eq("dealer_id", dealer.id)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (vehiclesError) console.error("Dealer public site vehicles query failed:", vehiclesError.message);

  const publishedVehicles = vehicles ?? [];
  const phoneDigits = (dealer.phone ?? "").replace(/\D/g, "");
  const whatsappNumber = phoneDigits.startsWith("0") ? "213" + phoneDigits.slice(1) : phoneDigits;
  const siteName = dealer.site_name?.trim() || dealer.name || "معرض سيارات";
  const appUrl = dealer.app_url && /^https?:\/\//i.test(dealer.app_url) ? dealer.app_url : null;
  const mapsUrl = dealer.maps_url && /^https?:\/\//i.test(dealer.maps_url) ? dealer.maps_url : null;

  const theme = safeTheme(dealer.site_theme);
  const socialLinks = [
    { name: "Instagram", url: dealer.instagram_url, symbol: "◎", background: "linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045)", color: "#fff" },
    { name: "Facebook", url: dealer.facebook_url, symbol: "f", background: "#1877f2", color: "#fff" },
    { name: "TikTok", url: dealer.tiktok_url, symbol: "♪", background: "#111827", color: "#fff" },
  ].filter((item) => item.url && /^https:\/\//i.test(item.url));
  const mapQuery = dealer.address?.trim() || siteName;
  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;
  const directionsUrl = mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const hasMap = Boolean(dealer.address?.trim() || mapsUrl);

  return (
    <main dir="rtl" style={{ minHeight: "100vh", background: theme.background, color: theme.text, fontFamily: "Arial,sans-serif" }}>
      <header style={{ position: "relative", overflow: "hidden", background: theme.primary, color: "white" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto", padding: "18px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
            {dealer.logo_url
              ? <img src={dealer.logo_url} alt={siteName} style={{ width: 58, height: 58, borderRadius: 16, objectFit: "contain", background: "white", padding: 4 }} />
              : <div style={{ width: 58, height: 58, borderRadius: 16, display: "grid", placeItems: "center", background: "rgba(255,255,255,.13)", fontSize: 28 }}>🚘</div>}
            <div>
              <h1 style={{ margin: 0, fontSize: 23, letterSpacing: "-.4px" }}>{siteName}</h1>
              <p style={{ margin: "5px 0 0", color: "rgba(255,255,255,.72)", fontSize: 13 }}>الموقع الرسمي للمعرض</p>
            </div>
          </div>
          <nav style={{ display: "flex", gap: 9, flexWrap: "wrap", alignItems: "center" }}>
            <a href="#vehicles" style={{ color: "white", textDecoration: "none", padding: "10px 12px" }}>السيارات</a>
            {mapsUrl && <a href={mapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: "white", textDecoration: "none", padding: "10px 12px" }}>موقعنا</a>}
            {dealer.phone && <a href={`tel:${dealer.phone}`} style={{ color: theme.primary, background: "white", borderRadius: 10, padding: "11px 16px", textDecoration: "none", fontWeight: 800 }}>اتصل بنا</a>}
            {appUrl && <a href={appUrl} target="_blank" rel="noopener noreferrer" style={{ color: "white", background: theme.accent, borderRadius: 10, padding: "11px 16px", textDecoration: "none", fontWeight: 800 }}>تحميل التطبيق</a>}
          </nav>
        </div>
      </header>

      <section style={{ background: `linear-gradient(115deg,${theme.primary},#102235)`, color: "white", padding: "58px 20px 66px", position: "relative" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", gap: 28, alignItems: "center" }}>
          <div>
            <span style={{ display: "inline-block", color: theme.accent, fontWeight: 800, letterSpacing: ".4px" }}>مرحباً بكم في {siteName}</span>
            <h2 style={{ fontSize: "clamp(30px,5vw,48px)", lineHeight: 1.25, margin: "14px 0", maxWidth: 700 }}>سيارتك القادمة تبدأ من هنا</h2>
            <p style={{ maxWidth: 680, color: "rgba(255,255,255,.78)", lineHeight: 2, fontSize: 16, margin: 0 }}>
              {dealer.description?.trim() || "اكتشفوا تشكيلتنا من السيارات وتواصلوا معنا مباشرة للحصول على المعلومات والتفاصيل."}
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 25 }}>
              <a href="#vehicles" style={{ background: theme.accent, color: "#17243a", padding: "13px 19px", borderRadius: 11, textDecoration: "none", fontWeight: 900 }}>تصفح السيارات</a>
              {dealer.phone && <a href={`tel:${dealer.phone}`} style={{ border: "1px solid rgba(255,255,255,.35)", color: "white", padding: "13px 19px", borderRadius: 11, textDecoration: "none", fontWeight: 800 }}>تواصل معنا</a>}
            </div>
          </div>
          <div style={{ justifySelf: "center", width: "min(100%,300px)", border: "1px solid rgba(255,255,255,.18)", borderRadius: 24, padding: 22, background: "rgba(255,255,255,.08)", backdropFilter: "blur(8px)" }}>
            <div style={{ fontSize: 42, marginBottom: 10 }}>🚗</div>
            <strong style={{ display: "block", fontSize: 34 }}>{publishedVehicles.length}</strong>
            <span style={{ color: "rgba(255,255,255,.75)" }}>سيارة متوفرة حالياً</span>
            {dealer.address && <p style={{ borderTop: "1px solid rgba(255,255,255,.18)", paddingTop: 13, margin: "18px 0 0", color: "rgba(255,255,255,.8)", lineHeight: 1.8 }}>📍 {dealer.address}</p>}
          </div>
        </div>
      </section>

      <section id="vehicles" style={{ maxWidth: 1180, margin: "0 auto", padding: "42px 20px 56px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 14, flexWrap: "wrap", marginBottom: 22 }}>
          <div>
            <span style={{ color: theme.accent, fontWeight: 900 }}>تشكيلتنا</span>
            <h2 style={{ margin: "6px 0", fontSize: 29 }}>السيارات المعروضة</h2>
            <p style={{ color: "#778294", margin: 0 }}>اختر سيارتك وتعرّف على تفاصيلها.</p>
          </div>
          <span style={{ background: "white", border: "1px solid #e5e9ef", borderRadius: 30, padding: "9px 15px", fontWeight: 800 }}>{publishedVehicles.length} سيارة</span>
        </div>

        {publishedVehicles.length === 0 ? (
          <div style={{ background: "white", border: "1px solid #e5e9ef", borderRadius: 18, padding: 38, textAlign: "center", color: "#667085" }}>لا توجد سيارات منشورة حالياً. يرجى زيارتنا لاحقاً.</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))", gap: 20 }}>
            {publishedVehicles.map((vehicle) => {
              const images = (vehicle.vehicle_images ?? []).filter((image: { image_url: string | null }) => image.image_url)
                .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order);
              const imageUrl = images[0]?.image_url || "/car-placeholder.svg";
              const commune = Array.isArray(vehicle.communes) ? vehicle.communes[0] : vehicle.communes;
              const wilaya = Array.isArray(vehicle.wilayas) ? vehicle.wilayas[0] : vehicle.wilayas;
              const location = [commune?.name_ar, wilaya?.name_ar].filter(Boolean).join("، ");
              return (
                <article key={vehicle.id} style={{ overflow: "hidden", background: "white", border: "1px solid #e7ebf0", borderRadius: 18, boxShadow: "0 12px 30px rgba(16,24,40,.07)", transition: "transform .2s" }}>
                  <Link href={`/vehicles/${vehicle.id}`} style={{ color: "inherit", textDecoration: "none" }}>
                    <div style={{ height: 205, background: "#e9edf2", position: "relative" }}>
                      <img src={imageUrl} alt={`${vehicle.brand} ${vehicle.model}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      <span style={{ position: "absolute", bottom: 12, right: 12, background: theme.accent, color: "#17243a", borderRadius: 8, padding: "6px 10px", fontSize: 12, fontWeight: 900 }}>{vehicle.condition === "new" ? "جديدة" : "مستعملة"}</span>
                    </div>
                    <div style={{ padding: 17 }}>
                      <h3 style={{ margin: "0 0 10px", fontSize: 19 }}>{vehicle.brand} {vehicle.model} {vehicle.year ?? ""}</h3>
                      <strong style={{ color: theme.primary, fontSize: 21 }}>{money(Number(vehicle.price_dzd) || 0)}</strong>
                      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", color: "#748094", fontSize: 13, marginTop: 13 }}>
                        {vehicle.mileage_km != null && <span>◉ {new Intl.NumberFormat("fr-DZ").format(vehicle.mileage_km)} كم</span>}
                        {vehicle.fuel && <span>⛽ {vehicle.fuel}</span>}
                        {vehicle.transmission && <span>⚙ {vehicle.transmission}</span>}
                      </div>
                      {location && <p style={{ color: "#748094", fontSize: 13, margin: "12px 0 0" }}>📍 {location}</p>}
                      <span style={{ display: "block", textAlign: "center", marginTop: 17, padding: 12, borderRadius: 10, background: theme.primary, color: "white", fontWeight: 800 }}>عرض تفاصيل السيارة ←</span>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {hasMap && (
        <section style={{ background: "white", padding: "42px 20px" }}>
          <div style={{ maxWidth: 1180, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", gap: 24, alignItems: "center" }}>
            <div style={{ overflow: "hidden", borderRadius: 18, border: "1px solid #e5e9ef", minHeight: 300 }}>
              <iframe title={`خريطة موقع ${siteName}`} src={mapEmbedUrl} width="100%" height="320" style={{ border: 0, display: "block" }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <div>
              <span style={{ color: theme.accent, fontWeight: 900 }}>زورونا</span>
              <h2 style={{ fontSize: 28, margin: "8px 0" }}>موقعنا على الخريطة</h2>
              <p style={{ color: "#748094", lineHeight: 1.9 }}>{dealer.address || "يمكنك الوصول إلينا بسهولة عبر خرائط Google."}</p>
              <a href={directionsUrl} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", background: theme.primary, color: "white", borderRadius: 10, padding: "13px 18px", textDecoration: "none", fontWeight: 800 }}>افتح الاتجاهات في Google Maps ↗</a>
            </div>
          </div>
        </section>
      )}

      <footer style={{ background: theme.primary, color: "rgba(255,255,255,.82)", padding: "32px 20px", textAlign: "center" }}>
        <strong style={{ color: "white", fontSize: 19 }}>{siteName}</strong>
        {dealer.phone && <p style={{ margin: "10px 0" }}>للتواصل: <a href={`tel:${dealer.phone}`} style={{ color: "white" }}>{dealer.phone}</a></p>}
        {dealer.address && <p style={{ margin: "7px 0" }}>{dealer.address}</p>}

        {socialLinks.length > 0 && <div aria-label="حسابات التواصل الاجتماعي" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, flexWrap: "wrap", margin: "18px 0" }}>
          {socialLinks.map((item) => <a key={item.name} href={item.url!} target="_blank" rel="noopener noreferrer" aria-label={item.name} title={item.name} style={{ width: 48, height: 48, borderRadius: 16, display: "grid", placeItems: "center", background: item.background, color: item.color, textDecoration: "none", fontSize: 27, fontWeight: 900, boxShadow: "0 5px 14px rgba(0,0,0,.18)" }}>{item.symbol}</a>)}
        </div>}
        <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
          {dealer.phone && <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" style={{ color: "#102a1c", background: "#25d366", padding: "11px 17px", borderRadius: 10, textDecoration: "none", fontWeight: 900 }}>تواصل عبر WhatsApp</a>}
          {mapsUrl && <a href={mapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: "white", border: "1px solid rgba(255,255,255,.35)", padding: "11px 17px", borderRadius: 10, textDecoration: "none" }}>موقعنا على الخريطة</a>}
        </div>
        <p style={{ fontSize: 12, color: "rgba(255,255,255,.55)", margin: "22px 0 0" }}>© {new Date().getFullYear()} {siteName}</p>
      </footer>
    </main>
  );
}
