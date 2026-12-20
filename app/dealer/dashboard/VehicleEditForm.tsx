"use client";

import { useEffect, useMemo, useState } from "react";

type Wilaya = { id: number; name_ar: string; name_fr: string };
type Commune = { id: number; wilaya_id: number; name_ar: string; name_fr: string };
type Vehicle = {
  id: string; brand: string; model: string; year: number; price_dzd: number;
  mileage_km: number; category: string; fuel: string; transmission: string;
  condition: string; description: string | null; wilaya_id: number | null; commune_id: number | null;
};
type Props = { vehicle: Vehicle; action: (formData: FormData) => void | Promise<void> };

const field: React.CSSProperties = { width: "100%", boxSizing: "border-box", padding: 10, border: "1px solid #d0d5dd", borderRadius: 8, fontSize: 14 };
const label: React.CSSProperties = { display: "grid", gap: 5, fontSize: 14, color: "#344054" };
const primary: React.CSSProperties = { padding: "10px 15px", border: 0, borderRadius: 8, background: "#263d63", color: "white", cursor: "pointer", fontWeight: 700 };

export default function VehicleEditForm({ vehicle, action }: Props) {
  const [open, setOpen] = useState(false);
  const [wilayas, setWilayas] = useState<Wilaya[]>([]);
  const [communes, setCommunes] = useState<Commune[]>([]);
  const [wilayaId, setWilayaId] = useState(String(vehicle.wilaya_id ?? ""));
  const [communeId, setCommuneId] = useState(String(vehicle.commune_id ?? ""));
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!open || wilayas.length) return;
    let active = true;
    setLoading(true);
    fetch("/api/locations", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("تعذر تحميل الولايات والبلديات");
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        setWilayas(data.wilayas ?? []);
        setCommunes(data.communes ?? []);
      })
      .catch(() => { if (active) setLoadError("تعذر تحميل الولايات والبلديات. أعد فتح النموذج."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [open, wilayas.length]);

  const availableCommunes = useMemo(
    () => communes.filter((commune) => String(commune.wilaya_id) === wilayaId),
    [communes, wilayaId]
  );

  return (
    <div style={{ width: "100%" }}>
      <button type="button" onClick={() => setOpen((value) => !value)} style={{ ...primary, background: open ? "#667085" : "#16734a" }}>
        {open ? "إغلاق التعديل" : "تعديل"}
      </button>
      {open && (
        <form action={action} style={{ marginTop: 14, padding: 14, background: "#f8fafc", border: "1px solid #e5e9ef", borderRadius: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 11 }}>
          <input type="hidden" name="vehicle_id" value={vehicle.id} />
          <label style={label}>الماركة<input name="brand" required maxLength={60} defaultValue={vehicle.brand} style={field} /></label>
          <label style={label}>الطراز<input name="model" required maxLength={80} defaultValue={vehicle.model} style={field} /></label>
          <label style={label}>السنة<input name="year" type="number" required min="1950" max="2100" defaultValue={vehicle.year} style={field} /></label>
          <label style={label}>السعر بالدينار<input name="price_dzd" type="number" required min="0" defaultValue={vehicle.price_dzd} style={field} /></label>
          <label style={label}>المسافة (كم)<input name="mileage_km" type="number" min="0" defaultValue={vehicle.mileage_km ?? 0} style={field} /></label>
          <label style={label}>الصنف<select name="category" defaultValue={vehicle.category ?? "other"} style={field}><option value="Berline">Berline</option><option value="SUV">SUV</option><option value="Citadine">Citadine</option><option value="Utilitaire">Utilitaire</option><option value="Pickup">Pickup</option><option value="other">أخرى</option></select></label>
          <label style={label}>الوقود<select name="fuel" defaultValue={vehicle.fuel} style={field}><option value="essence">بنزين</option><option value="diesel">ديزل</option><option value="gpl">غاز GPL</option><option value="hybrid">هجين</option><option value="electric">كهرباء</option></select></label>
          <label style={label}>ناقل الحركة<select name="transmission" defaultValue={vehicle.transmission} style={field}><option value="manual">يدوي</option><option value="automatic">أوتوماتيكي</option></select></label>
          <label style={label}>الحالة<select name="condition" defaultValue={vehicle.condition} style={field}><option value="used">مستعملة</option><option value="new">جديدة</option></select></label>
          <label style={label}>الولاية<select name="wilaya_id" required value={wilayaId} onChange={(event) => { setWilayaId(event.target.value); setCommuneId(""); }} style={field}><option value="">اختر الولاية</option>{wilayas.map((w) => <option key={w.id} value={w.id}>{w.id} - {w.name_ar}</option>)}</select></label>
          <label style={label}>البلدية<select name="commune_id" required value={communeId} onChange={(event) => setCommuneId(event.target.value)} disabled={!wilayaId || loading} style={field}><option value="">اختر البلدية</option>{availableCommunes.map((c) => <option key={c.id} value={c.id}>{c.name_ar}</option>)}</select></label>
          <label style={{ ...label, gridColumn: "1 / -1" }}>الوصف<textarea name="description" rows={3} defaultValue={vehicle.description ?? ""} style={field} /></label>
          {loading && <p style={{ color: "#667085", gridColumn: "1 / -1" }}>جارٍ تحميل الولايات والبلديات...</p>}
          {loadError && <p role="alert" style={{ color: "#a12626", gridColumn: "1 / -1" }}>{loadError}</p>}
          <div style={{ gridColumn: "1 / -1" }}><button type="submit" disabled={loading || !!loadError || !wilayaId || !communeId} style={{ ...primary, opacity: loading || !!loadError || !wilayaId || !communeId ? 0.6 : 1 }}>حفظ التعديلات</button></div>
        </form>
      )}
    </div>
  );
}
