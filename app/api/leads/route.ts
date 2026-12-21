import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const phonePattern = /^(0[567][0-9]{8}|\+213[567][0-9]{8})$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const vehicleId = String(body.vehicle_id ?? "").trim();
    const customerName = String(body.customer_name ?? "").trim();
    const customerPhone = String(body.customer_phone ?? "").trim().replace(/[\s()-]/g, "");
    const message = String(body.message ?? "").trim();

    if (!uuidPattern.test(vehicleId) || customerName.length < 2 || customerName.length > 100 ||
        !phonePattern.test(customerPhone) || message.length > 1000) {
      return NextResponse.json({ error: "تحقق من الاسم ورقم الهاتف والرسالة." }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: vehicle, error: vehicleError } = await supabase
      .from("vehicles")
      .select("id,dealer_id,status")
      .eq("id", vehicleId)
      .eq("status", "published")
      .maybeSingle();

    if (vehicleError || !vehicle) {
      return NextResponse.json({ error: "السيارة غير متاحة لاستقبال الطلبات حالياً." }, { status: 404 });
    }

    const { data: dealer, error: dealerError } = await supabase
      .from("dealers")
      .select("id,is_active")
      .eq("id", vehicle.dealer_id)
      .maybeSingle();

    if (dealerError || !dealer?.is_active) {
      return NextResponse.json({ error: "المعرض غير متاح حالياً." }, { status: 409 });
    }

    const { error: insertError } = await supabase.from("leads").insert({
      vehicle_id: vehicle.id,
      dealer_id: vehicle.dealer_id,
      customer_name: customerName,
      customer_phone: customerPhone,
      message: message || null,
      status: "new",
    });

    if (insertError) {
      console.error("Lead submission failed:", insertError);
      return NextResponse.json({ error: "تعذر حفظ الطلب حالياً. حاول لاحقاً." }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Lead API error:", error);
    return NextResponse.json({ error: "حدث خطأ أثناء إرسال الطلب." }, { status: 400 });
  }
}
