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

export async function GET(request: Request) {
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
  endpoint.searchParams.set("limit", "100");
  const filters = new URL(request.url).searchParams;
  const q = filters.get("q")?.trim();
  const category = filters.get("category");
  const minPrice = filters.get("min_price");
  const maxPrice = filters.get("max_price");
  const minYear = filters.get("min_year");
  const maxYear = filters.get("max_year");
  const fuel = filters.get("fuel");
  const transmission = filters.get("transmission");
  if (q) { const safe = q.replace(/[^\\p{L}\\p{N}\\s-]/gu, " ").trim().replace(/\\s+/g, " "); if (safe) endpoint.searchParams.set("or", `(brand.ilike.*${safe}*,model.ilike.*${safe}*)`); }
  const allowedCategories = ["SUV", "Berline", "Citadine", "Utilitaire", "Pickup", "other"];
  if (category && allowedCategories.includes(category)) endpoint.searchParams.set("category", `eq.${category}`);
  if (minPrice && Number.isFinite(Number(minPrice)) && Number(minPrice) >= 0) endpoint.searchParams.append("price_dzd", `gte.${Number(minPrice)}`);
  if (maxPrice && Number.isFinite(Number(maxPrice)) && Number(maxPrice) >= 0) endpoint.searchParams.append("price_dzd", `lte.${Number(maxPrice)}`);
  if (minYear && Number.isInteger(Number(minYear))) endpoint.searchParams.append("year", `gte.${Number(minYear)}`);
  if (maxYear && Number.isInteger(Number(maxYear))) endpoint.searchParams.append("year", `lte.${Number(maxYear)}`);
  if (fuel) endpoint.searchParams.set("fuel", `eq.${fuel}`);
  if (fuel && ["essence", "diesel", "gpl", "hybrid", "electric"].includes(fuel)) endpoint.searchParams.set("fuel", `eq.${fuel}`);
  if (transmission && ["manual", "automatic"].includes(transmission)) endpoint.searchParams.set("transmission", `eq.${transmission}`);
  const wilayaId = filters.get("wilaya_id");
  const communeId = filters.get("commune_id");
  if (wilayaId && /^[1-9]\\d*$/.test(wilayaId)) endpoint.searchParams.set("wilaya_id", `eq.${wilayaId}`);
  if (communeId && /^[1-9]\\d*$/.test(communeId)) endpoint.searchParams.set("commune_id", `eq.${communeId}`);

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
