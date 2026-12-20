"use client";

import { useEffect, useMemo, useState } from "react";

type Wilaya = { id: number; name_ar: string };
type Commune = { id: number; wilaya_id: number; name_ar: string };

const style: React.CSSProperties = { width: "100%", boxSizing: "border-box", padding: 11, border: "1px solid #d0d5dd", borderRadius: 8, fontSize: 15 };

export default function VehicleLocationFields() {
  const [wilayas, setWilayas] = useState<Wilaya[]>([]);
  const [communes, setCommunes] = useState<Commune[]>([]);
  const [wilayaId, setWilayaId] = useState("");
  const [communeId, setCommuneId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/locations", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("locations");
        return response.json();
      })
      .then((data) => {
        if (active) { setWilayas(data.wilayas ?? []); setCommunes(data.communes ?? []); }
      })
      .catch(() => { if (active) setError("تعذر تحميل الولايات والبلديات."); });
    return () => { active = false; };
  }, []);

  const available = useMemo(() => communes.filter((c) => String(c.wilaya_id) === wilayaId), [communes, wilayaId]);

  return (
    <>
      <label>الولاية<select name="wilaya_id" required value={wilayaId} onChange={(e) => { setWilayaId(e.target.value); setCommuneId(""); }} style={style}><option value="">اختر الولاية</option>{wilayas.map((w) => <option key={w.id} value={w.id}>{w.id} - {w.name_ar}</option>)}</select></label>
      <label>البلدية<select name="commune_id" required value={communeId} onChange={(e) => setCommuneId(e.target.value)} disabled={!wilayaId} style={style}><option value="">اختر البلدية</option>{available.map((c) => <option key={c.id} value={c.id}>{c.name_ar}</option>)}</select></label>
      {error && <p role="alert" style={{ color: "#a12626", gridColumn: "1 / -1" }}>{error}</p>}
    </>
  );
}
