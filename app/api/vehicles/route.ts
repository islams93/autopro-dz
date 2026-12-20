import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type VehicleImageRow = { image_url: string | null; sort_order: number };
type VehicleRelation = { name_ar: string | null } | null;
type DealerRelation = { name: string | null; phone: string | null } | null;
type VehicleRow = {
  id: string;
  brand: string | null;
  model: string | null;
  year: number | null;
  mileage_km: number | null;
  fuel: string | null;
  transmission: string | null;
  condition: string | null;
  price_dzd: number | string | null;
  category: string | null;
  wilayas: VehicleRelation;
  communes: VehicleRelation;
  vehicle_images: VehicleImageRow[] | null;
  dealers: DealerRelation;
};

const fuelLabels: Record<string, string> = {
  essence: "بنزين",
  diesel: "ديزل",
  gpl: "غاز GPL",
  hybrid: "هجين",
  electric: "كهربائية",
};

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return NextResponse.json(
      { error: "Supabase environment variables are missing." },
      { status: 503 }
    );
  }

  const select = [
    "id", "brand", "model", "year", "mileage_km", "fuel",
    "transmission", "condition", "price_dzd", "category",
    "wilayas(name_ar)", "communes(name_ar)",
    "vehicle_images(image_url,sort_order)", "dealers(name,phone)"
  ].join(",");

  const endpoint = new URL("/rest/v1/vehicles", url);
  endpoint.searchParams.set("select", select);
  endpoint.searchParams.set("status", "eq.published");
  endpoint.searchParams.set("order", "created_at.desc");

  try {
    const response = await fetch(endpoint, {
      headers: {
        apikey: key,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("Supabase vehicles query failed:", response.status, detail);
      return NextResponse.json(
        { error: "تعذر تحميل إعلانات السيارات حالياً." },
        { status: 502 }
      );
    }

    const rows = (await response.json()) as VehicleRow[];
    const vehicles = rows.map((v) => {
      const images = [...(v.vehicle_images ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order
      );
      const location = [v.communes?.name_ar, v.wilayas?.name_ar]
        .filter(Boolean)
        .join("، ");

      return {
        id: v.id,
        name: [v.brand, v.model].filter(Boolean).join(" "),
        year: v.year,
        price: Number(v.price_dzd),
        km: v.mileage_km == null
          ? "غير محدد"
          : `${new Intl.NumberFormat("fr-DZ").format(v.mileage_km)} كم`,
        fuel: v.fuel ? (fuelLabels[v.fuel] ?? v.fuel) : "غير محدد",
        gearbox: v.transmission === "automatic" ? "أوتوماتيك" : "يدوي",
        location: location || "الجزائر",
        image: images[0]?.image_url || "/car-placeholder.svg",
        category: v.category,
        tag: v.condition === "new" ? "جديدة" : undefined,
        phone: v.dealers?.phone ?? "",
        dealer: v.dealers?.name ?? "",
      };
    });

    return NextResponse.json(vehicles, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Vehicles API error:", error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء الاتصال بقاعدة البيانات." },
      { status: 500 }
    );
  }
}
