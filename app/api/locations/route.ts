import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return NextResponse.json({ error: "Supabase environment variables are missing." }, { status: 503 });
  }

  const headers = { apikey: key, Accept: "application/json" };
  try {
    const [wilayaResponse, communeResponse] = await Promise.all([
      fetch(new URL("/rest/v1/wilayas?select=id,name_ar,name_fr&is_active=eq.true&order=id.asc", url), { headers, cache: "no-store" }),
      fetch(new URL("/rest/v1/communes?select=id,wilaya_id,name_ar,name_fr&is_active=eq.true&order=name_ar.asc", url), { headers, cache: "no-store" }),
    ]);

    if (!wilayaResponse.ok || !communeResponse.ok) {
      console.error("Supabase locations query failed:", wilayaResponse.status, communeResponse.status);
      return NextResponse.json({ error: "تعذر تحميل الولايات والبلديات." }, { status: 502 });
    }

    const [wilayas, communes] = await Promise.all([wilayaResponse.json(), communeResponse.json()]);
    return NextResponse.json({ wilayas, communes }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Locations API error:", error);
    return NextResponse.json({ error: "حدث خطأ أثناء تحميل المواقع." }, { status: 500 });
  }
}
