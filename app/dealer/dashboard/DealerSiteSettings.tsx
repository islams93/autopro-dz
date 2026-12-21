"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  dealerId: string;
  siteName: string;
  appUrl: string;
  logoUrl: string;
  siteUrl: string;
  action: (formData: FormData) => void | Promise<void>;
};

const fieldStyle = {
  width: "100%",
  boxSizing: "border-box" as const,
  padding: 11,
  border: "1px solid #d0d5dd",
  borderRadius: 8,
  fontSize: 15,
};

const buttonStyle = {
  padding: "11px 16px",
  border: 0,
  borderRadius: 8,
  background: "#263d63",
  color: "white",
  cursor: "pointer",
  fontWeight: 700,
};

export default function DealerSiteSettings({
  dealerId,
  siteName,
  appUrl,
  logoUrl,
  siteUrl,
  action,
}: Props) {
  const [currentLogo, setCurrentLogo] = useState(logoUrl);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function uploadLogo(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setMessage("الصيغ المسموحة للشعار: JPG وPNG وWEBP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage("حجم الشعار يجب ألا يتجاوز 5 ميغابايت.");
      return;
    }

    setUploading(true);
    setMessage("");
    try {
      const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
      const path = `${dealerId}/site/logo-${crypto.randomUUID()}.${extension}`;
      const supabase = createClient();
      const { error } = await supabase.storage.from("vehicle-images").upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (error) throw error;
      const { data } = supabase.storage.from("vehicle-images").getPublicUrl(path);
      setCurrentLogo(data.publicUrl);
      setMessage("تم رفع الشعار. اضغط حفظ الإعدادات لتثبيته في موقعك.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "تعذر رفع الشعار.");
    } finally {
      setUploading(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(siteUrl);
      setMessage("تم نسخ رابط موقع المعرض.");
    } catch {
      setMessage("انسخ الرابط من الحقل مباشرة.");
    }
  }

  return (
    <form action={action} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14 }}>
      <label>
        اسم الموقع الذي يظهر للزوار
        <input name="site_name" maxLength={100} defaultValue={siteName} placeholder="مثال: معرض الإسلام للسيارات" style={fieldStyle} />
      </label>
      <label>
        رابط تطبيق المعرض (اختياري)
        <input name="app_url" type="url" defaultValue={appUrl} placeholder="https://..." style={fieldStyle} />
      </label>
      <div style={{ gridColumn: "1 / -1" }}>
        <strong style={{ display: "block", marginBottom: 8 }}>شعار المعرض</strong>
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          {currentLogo ? (
            <img src={currentLogo} alt="شعار المعرض" style={{ width: 84, height: 84, objectFit: "contain", border: "1px solid #e5e9ef", borderRadius: 10, background: "white" }} />
          ) : (
            <div style={{ width: 84, height: 84, display: "grid", placeItems: "center", border: "1px dashed #cbd5e1", borderRadius: 10, color: "#667085" }}>لا يوجد شعار</div>
          )}
          <label style={{ ...buttonStyle, display: "inline-flex", alignItems: "center", gap: 8 }}>
            {uploading ? "جارٍ رفع الشعار..." : "رفع شعار"}
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={uploadLogo} style={{ display: "none" }} />
          </label>
        </div>
        <input type="hidden" name="logo_url" value={currentLogo} />
        <p style={{ color: "#667085", fontSize: 12 }}>JPG أو PNG أو WEBP، بحد أقصى 5 ميغابايت.</p>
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
