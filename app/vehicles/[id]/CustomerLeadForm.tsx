"use client";

import { FormEvent, useState } from "react";

type Props = { vehicleId: string };

export default function CustomerLeadForm({ vehicleId }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vehicle_id: vehicleId, customer_name: name, customer_phone: phone, message }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر إرسال الطلب.");
      setResult({ ok: true, text: "تم إرسال طلبك بنجاح. سيتواصل معك المعرض." });
      setName("");
      setPhone("");
      setMessage("");
    } catch (error) {
      setResult({ ok: false, text: error instanceof Error ? error.message : "حدث خطأ. حاول مجدداً." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section style={{ marginTop: 18, padding: 18, border: "1px solid #e5e9ef", borderRadius: 14, background: "#fff" }}>
      <h2 style={{ marginTop: 0 }}>أرسل طلب استفسار عن السيارة</h2>
      <p style={{ color: "#667085", lineHeight: 1.7 }}>اترك بياناتك وسيتلقى المعرض طلبك مباشرة.</p>
      <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
        <label style={{ display: "grid", gap: 6 }}>الاسم الكامل
          <input required minLength={2} maxLength={100} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="اسمك الكامل" style={fieldStyle}/>
        </label>
        <label style={{ display: "grid", gap: 6 }}>رقم الهاتف
          <input required type="tel" maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="0550123456 أو +213..." style={fieldStyle}/>
        </label>
        <label style={{ display: "grid", gap: 6 }}>رسالتك (اختياري)
          <textarea maxLength={1000} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="أريد معرفة المزيد عن السيارة..." style={{ ...fieldStyle, resize: "vertical" }}/>
        </label>
        <button type="submit" disabled={busy} style={{ border: 0, borderRadius: 9, padding: 13, background: busy ? "#98a2b3" : "#263d63", color: "#fff", fontWeight: 700, cursor: busy ? "wait" : "pointer" }}>
          {busy ? "جارٍ إرسال الطلب..." : "إرسال طلب الاستفسار"}
        </button>
        {result && <p role="status" style={{ margin: 0, color: result.ok ? "#176b36" : "#a12626" }}>{result.text}</p>}
      </form>
    </section>
  );
}

const fieldStyle = { width: "100%", boxSizing: "border-box" as const, padding: 11, border: "1px solid #d0d5dd", borderRadius: 8, fontSize: 15, fontFamily: "inherit" };
