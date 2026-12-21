"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Theme = { primary: string; accent: string; background: string; text: string };
type Props = {
  dealerId: string;
  siteName: string;
  appUrl: string;
  logoUrl: string;
  mapsUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  theme: Theme;
  siteUrl: string;
  action: (formData: FormData) => void | Promise<void>;
};

const fieldStyle = {
  width: "100%", boxSizing: "border-box" as const, padding: 11,
  border: "1px solid #d0d5dd", borderRadius: 9, fontSize: 15, marginTop: 6,
};
const buttonStyle = {
  padding: "11px 16px", border: 0, borderRadius: 9, background: "#263d63",
  color: "white", cursor: "pointer", fontWeight: 700,
};

const defaults: Theme = {
  primary: "#17324d", accent: "#d7a84b", background: "#f4f6f8", text: "#17243a",
};

export default function DealerSiteSettings({
  dealerId, siteName, appUrl, logoUrl, mapsUrl, instagramUrl, facebookUrl, tiktokUrl, theme, siteUrl, action,
}: Props) {
  const [currentLogo, setCurrentLogo] = useState(logoUrl);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [colors, setColors] = useState<Theme>({ ...defaults, ...(theme ?? {}) });

  function changeColor(key: keyof Theme, value: string) {
    setColors((old) => ({ ...old, [key]: value }));
  }

  async function uploadLogo(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) { setMessage("الصيغ المسموحة للشعار: JPG وPNG وWEBP."); return; }
    if (file.size > 5 * 1024 * 1024) { setMessage("حجم الشعار يجب ألا يتجاوز 5 ميغابايت."); return; }

    setUploading(true);
    setMessage("");
    try {
      const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
      const path = `${dealerId}/site/logo-${crypto.randomUUID()}.${extension}`;
      const supabase = createClient();
      const { error } = await supabase.storage.from("vehicle-images").upload(path, file, {
        contentType: file.type, upsert: false,
      });
      if (error) throw error;
      const { data } = supabase.storage.from("vehicle-images").getPublicUrl(path);
      setCurrentLogo(data.publicUrl);
      setMessage("تم رفع الشعار. اضغط حفظ الإعدادات لتثبيته في موقعك.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "تعذر رفع الشعار.");
    } finally { setUploading(false); }
  }

  async function copyLink() {
    try { await navigator.clipboard.writeText(siteUrl); setMessage("تم نسخ رابط موقع المعرض."); }
    catch { setMessage("انسخ الرابط من الحقل مباشرة."); }
  }

  return (
    <form action={action} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 14 }}>
      <label>
        اسم الموقع الذي يظهر للزوار
        <input name="site_name" maxLength={100} defaultValue={siteName} placeholder="مثال: معرض الإسلام للسيارات" style={fieldStyle} />
      </label>
      <label>
        رابط تطبيق المعرض (اختياري)
        <input name="app_url" type="url" defaultValue={appUrl} placeholder="https://..." style={fieldStyle} />
      </label>

      <div style={{ gridColumn: "1 / -1", border: "1px solid #e5e9ef", borderRadius: 12, padding: 16, background: "#fbfcfe" }}>
        <h3 style={{ margin: "0 0 5px" }}>حسابات التواصل الاجتماعي</h3>
        <p style={{ color: "#667085", fontSize: 13, margin: "0 0 12px" }}>أضف روابط صفحات المعرض لتظهر أيقوناتها بشكل أنيق في موقع الزبائن.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 12 }}>
          <label><span style={{ color: "#d62976", fontWeight: 800 }}>◎ Instagram</span><input name="instagram_url" type="url" defaultValue={instagramUrl} placeholder="https://www.instagram.com/..." style={fieldStyle} /></label>
          <label><span style={{ color: "#1877f2", fontWeight: 800 }}>f Facebook</span><input name="facebook_url" type="url" defaultValue={facebookUrl} placeholder="https://www.facebook.com/..." style={fieldStyle} /></label>
          <label><span style={{ color: "#111", fontWeight: 800 }}>♪ TikTok</span><input name="tiktok_url" type="url" defaultValue={tiktokUrl} placeholder="https://www.tiktok.com/@..." style={fieldStyle} /></label>
        </div>
      </div>
      <label style={{ gridColumn: "1 / -1" }}>
        رابط موقع المحل على الخرائط (Google أو Apple)
        <input name="maps_url" type="url" defaultValue={mapsUrl} placeholder="ألصق رابط Google Maps أو Apple Maps هنا" style={fieldStyle} />
        <small style={{ display: "block", color: "#667085", marginTop: 5 }}>يمكنك لصق رابط المشاركة من خرائط Google أو Apple Maps. لعرض الخريطة داخل الموقع، أدخل عنوان المحل أيضاً في قسم «بيانات المعرض».</small>
      </label>

      <div style={{ gridColumn: "1 / -1" }}>
        <strong style={{ display: "block", marginBottom: 8 }}>شعار المعرض</strong>
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          {currentLogo
            ? <img src={currentLogo} alt="شعار المعرض" style={{ width: 84, height: 84, objectFit: "contain", border: "1px solid #e5e9ef", borderRadius: 10, background: "white" }} />
            : <div style={{ width: 84, height: 84, display: "grid", placeItems: "center", border: "1px dashed #cbd5e1", borderRadius: 10, color: "#667085" }}>لا يوجد شعار</div>}
          <label style={{ ...buttonStyle, display: "inline-flex", alignItems: "center", gap: 8 }}>
            {uploading ? "جارٍ رفع الشعار..." : "رفع شعار"}
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={uploadLogo} style={{ display: "none" }} />
          </label>
        </div>
        <input type="hidden" name="logo_url" value={currentLogo} />
        <p style={{ color: "#667085", fontSize: 12 }}>JPG أو PNG أو WEBP، بحد أقصى 5 ميغابايت.</p>
      </div>

      <div style={{ gridColumn: "1 / -1", border: "1px solid #e5e9ef", borderRadius: 12, padding: 16 }}>
        <h3 style={{ margin: "0 0 12px" }}>تخصيص ألوان موقع الزبائن</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12 }}>
          {([
            ["primary", "اللون الرئيسي"],
            ["accent", "لون التمييز"],
            ["background", "لون الخلفية"],
            ["text", "لون النصوص"],
          ] as [keyof Theme, string][]).map(([key, label]) => (
            <label key={key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, border: "1px solid #e5e9ef", padding: 10, borderRadius: 9 }}>
              <span>{label}</span>
              <input aria-label={label} type="color" value={colors[key]} onChange={(e) => changeColor(key, e.target.value)} style={{ width: 42, height: 34, border: 0, background: "transparent", cursor: "pointer" }} />
              <small dir="ltr">{colors[key]}</small>
            </label>
          ))}
        </div>
        <input type="hidden" name="site_theme" value={JSON.stringify(colors)} />
        <div style={{ marginTop: 14, borderRadius: 12, overflow: "hidden", border: "1px solid #e5e9ef", background: colors.background, color: colors.text }}>
          <div style={{ padding: 14, background: colors.primary, color: "white", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong>{siteName || "اسم معرضك"}</strong><span style={{ background: colors.accent, color: "#17243a", padding: "7px 12px", borderRadius: 8, fontWeight: 700 }}>اتصل بنا</span>
          </div>
          <div style={{ padding: 18 }}>
            <strong style={{ fontSize: 18 }}>معاينة شكل موقعك</strong>
            <p style={{ opacity: .75, margin: "7px 0 12px" }}>هكذا ستظهر الألوان للزوار.</p>
            <span style={{ display: "inline-block", background: colors.primary, color: "white", padding: "8px 12px", borderRadius: 8 }}>زر رئيسي</span>
            <span style={{ display: "inline-block", background: colors.accent, color: "#17243a", padding: "8px 12px", borderRadius: 8, marginRight: 8 }}>زر مميز</span>
          </div>
        </div>
        <button type="button" onClick={() => setColors(defaults)} style={{ ...buttonStyle, marginTop: 10, background: "#667085" }}>استعادة الألوان الافتراضية</button>
      </div>

      <div style={{ gridColumn: "1 / -1", padding: 14, background: "#f7f9fc", borderRadius: 10, border: "1px solid #e5e9ef" }}>
        <strong>رابط موقع المعرض المستقل</strong>
        <p style={{ margin: "7px 0", direction: "ltr", textAlign: "left", overflowWrap: "anywhere" }}>
          <a href={siteUrl} target="_blank" rel="noopener noreferrer">{siteUrl}</a>
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" onClick={copyLink} style={buttonStyle}>نسخ الرابط</button>
          <a href={siteUrl} target="_blank" rel="noopener noreferrer" style={{ ...buttonStyle, textDecoration: "none", background: "#16834a" }}>فتح الموقع</a>
        </div>
      </div>
      <div style={{ gridColumn: "1 / -1" }}>
        <button disabled={uploading} style={buttonStyle}>حفظ إعدادات الموقع</button>
      </div>
      {message && <p role="status" style={{ gridColumn: "1 / -1", color: message.includes("تعذر") ? "#a12626" : "#176b36", margin: 0 }}>{message}</p>}
    </form>
  );
}
