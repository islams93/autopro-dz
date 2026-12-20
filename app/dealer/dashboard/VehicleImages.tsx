"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type VehicleImage = {
  id: string;
  image_url: string;
  sort_order: number;
};

type Props = {
  dealerId: string;
  vehicleId: string;
  initialImages: VehicleImage[];
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function VehicleImages({ dealerId, vehicleId, initialImages }: Props) {
  const [images, setImages] = useState(initialImages);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function uploadFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setMessage("الصيغ المسموحة: JPG وPNG وWEBP فقط.");
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        setMessage("حجم كل صورة يجب ألا يتجاوز 5 ميغابايت.");
        return;
      }
    }

    setBusy(true);
    setMessage("");
    const supabase = createClient();

    try {
      for (const file of files) {
        const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
        const path = `${dealerId}/${vehicleId}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from("vehicle-images").upload(path, file, {
          contentType: file.type,
          upsert: false,
        });
        if (uploadError) throw uploadError;

        const { data: publicData } = supabase.storage.from("vehicle-images").getPublicUrl(path);
        const nextOrder = images.length;
        const { data: row, error: insertError } = await supabase
          .from("vehicle_images")
          .insert({ vehicle_id: vehicleId, image_url: publicData.publicUrl, sort_order: nextOrder })
          .select("id,image_url,sort_order")
          .single();

        if (insertError) {
          await supabase.storage.from("vehicle-images").remove([path]);
          throw insertError;
        }
        setImages((current) => [...current, row]);
      }
      setMessage("تم رفع الصور بنجاح.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "تعذر رفع الصور. حاول مرة أخرى.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteImage(image: VehicleImage) {
    if (!window.confirm("هل تريد حذف هذه الصورة؟")) return;
    setBusy(true);
    setMessage("");
    const supabase = createClient();

    const { error: rowError } = await supabase
      .from("vehicle_images")
      .delete()
      .eq("id", image.id)
      .eq("vehicle_id", vehicleId);

    if (rowError) {
      setMessage("تعذر حذف سجل الصورة.");
      setBusy(false);
      return;
    }

    const marker = "/vehicle-images/";
    const markerIndex = image.image_url.indexOf(marker);
    if (markerIndex >= 0) {
      const objectPath = decodeURIComponent(image.image_url.slice(markerIndex + marker.length));
      const { error: storageError } = await supabase.storage.from("vehicle-images").remove([objectPath]);
      if (storageError) setMessage("حُذف سجل الصورة، لكن تعذر حذف الملف من التخزين.");
    }

    setImages((current) => current.filter((item) => item.id !== image.id));
    if (!message) setMessage("تم حذف الصورة.");
    setBusy(false);
  }

  return (
    <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid #e5e9ef", width: "100%" }}>
      <strong>صور السيارة ({images.length})</strong>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "10px 0" }}>
        {images.map((image) => (
          <div key={image.id} style={{ width: 112 }}>
            <img src={image.image_url} alt="صورة السيارة" style={{ width: 112, height: 82, objectFit: "cover", borderRadius: 8, border: "1px solid #e5e9ef" }} />
            <button type="button" disabled={busy} onClick={() => deleteImage(image)} style={{ width: "100%", marginTop: 5, padding: 6, border: 0, borderRadius: 6, background: "#fff0f0", color: "#a12626", cursor: "pointer" }}>حذف الصورة</button>
          </div>
        ))}
      </div>
      <label style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "9px 12px", borderRadius: 8, background: "#eef3fa", color: "#263d63", cursor: busy ? "wait" : "pointer", fontWeight: 700 }}>
        {busy ? "جارٍ العمل..." : "إضافة صور"}
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={uploadFiles} style={{ display: "none" }} />
      </label>
      <p style={{ color: "#667085", fontSize: 12, marginBottom: 0 }}>JPG أو PNG أو WEBP، بحد أقصى 5 ميغابايت للصورة.</p>
      {message && <p role="status" style={{ color: message.includes("نجاح") || message.includes("حذف") ? "#176b36" : "#a12626", fontSize: 13 }}>{message}</p>}
    </div>
  );
}
