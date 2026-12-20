import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type Relation = { name_ar: string | null } | null;
type ImageRow = { id: string; image_url: string | null; sort_order: number };
type Dealer = {
  name: string | null;
  phone: string | null;
  address: string | null;
  description: string | null;
} | null;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return NextResponse.json({ error: "إعدادات قاعدة البيانات غير متوفرة." }, { status: 503 });
  }

  const endpoint = new URL("/rest/v1/vehicles", url);
  endpoint.searchParams.set(
    "select",
    "id,brand,model,year,mileage_km,fuel,transmission,condition,price_dzd,category,description,wilayas(name_ar),communes(name_ar),vehicle_images(id,image_url,sort_order),dealers(name,phone,address,description)"
  );
  endpoint.searchParams.set("id", `eq.${id}`);
  endpoint.searchParams.set("status", "eq.published");
  endpoint.searchParams.set("limit", "1");

  try {
    const response = await fetch(endpoint, {
      headers: { apikey: key, Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      console.error("Vehicle detail query failed:", response.status, await response.text());
      return NextResponse.json({ error: "تعذر تحميل تفاصيل السيارة." }, { status: 502 });
    }

    const rows = await response.json();
    const v = rows?.[0];
    if (!v) return NextResponse.json({ error: "السيارة غير موجودة أو لم تعد منشورة." }, { status: 404 });

    const images = ((v.vehicle_images ?? []) as ImageRow[])
      .filter((image) => image.image_url)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((image) => ({ id: image.id, url: image.image_url }));

    const dealer = v.dealers as Dealer;
    return NextResponse.json({
      id: v.id,
      name: [v.brand, v.model].filter(Boolean).join(" "),
      brand: v.brand,
      model: v.model,
      year: v.year,
      mileage: v.mileage_km,
      price: Number(v.price_dzd),
      fuel: v.fuel,
      transmission: v.transmission,
      condition: v.condition,
      category: v.category,
      description: v.description,
      location: [v.communes?.name_ar, v.wilayas?.name_ar].filter(Boolean).join("، "),
      images,
      dealer: dealer ? {
        name: dealer.name,
        phone: dealer.phone,
        address: dealer.address,
        description: dealer.description,
      } : null,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Vehicle detail API error:", error);
    return NextResponse.json({ error: "حدث خطأ أثناء الاتصال بقاعدة البيانات." }, { status: 500 });
  }
}
