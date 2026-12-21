"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function getActiveDealer() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");
  const { data: dealer, error } = await supabase.from("dealers").select("id,is_active").eq("owner_id", auth.user.id).maybeSingle();
  if (error || !dealer) redirect("/login?error=dealer");
  if (!dealer.is_active) redirect("/login?error=inactive");
  return { supabase, dealer };
}

export async function updateDealerProfile(formData: FormData) {
  const { supabase, dealer } = await getActiveDealer();
  const name = String(formData.get("name") ?? "").trim();
  let phone = String(formData.get("phone") ?? "").trim().replace(/[\s()-]/g, "");
  const address = String(formData.get("address") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (/^0[5-7][0-9]{8}$/.test(phone)) phone = "+213" + phone.slice(1);
  if (!name || !/^\+213[0-9]{9}$/.test(phone)) redirect("/dealer/dashboard?error=profile");
  const { error } = await supabase.from("dealers").update({ name, phone, address: address || null, description: description || null, updated_at: new Date().toISOString() }).eq("id", dealer.id);
  if (error) redirect("/dealer/dashboard?error=profile");
  redirect("/dealer/dashboard?ok=1");
}

export async function updateDealerSiteSettings(formData: FormData) {
  const { supabase, dealer } = await getActiveDealer();
  const siteName = String(formData.get("site_name") ?? "").trim();
  const appUrlRaw = String(formData.get("app_url") ?? "").trim();
  const logoUrl = String(formData.get("logo_url") ?? "").trim();
  const mapsUrlRaw = String(formData.get("maps_url") ?? "").trim();
  const instagramUrlRaw = String(formData.get("instagram_url") ?? "").trim();
  const facebookUrlRaw = String(formData.get("facebook_url") ?? "").trim();
  const tiktokUrlRaw = String(formData.get("tiktok_url") ?? "").trim();
  const themeRaw = String(formData.get("site_theme") ?? "");

  const parseHttpUrl = (raw: string): URL | null => {
    if (!raw) return null;
    try {
      const parsed = new URL(raw);
      return ["http:", "https:"].includes(parsed.protocol) ? parsed : null;
    } catch {
      return null;
    }
  };

  const appParsed = parseHttpUrl(appUrlRaw);
  if (appUrlRaw && !appParsed) redirect("/dealer/dashboard?error=site_app");
  const appUrl = appParsed?.toString() ?? null;

  let mapsUrl: string | null = null;
  if (mapsUrlRaw) {
    const parsed = parseHttpUrl(mapsUrlRaw);
    const host = parsed?.hostname.toLowerCase() ?? "";
    const allowed = host === "maps.app.goo.gl" || host === "goo.gl" ||
      host === "google.com" || host.endsWith(".google.com") ||
      host === "maps.apple" || host === "maps.apple.com" ||
      host === "apple.com" || host.endsWith(".apple.com");
    if (!parsed || !allowed) redirect("/dealer/dashboard?error=site_maps");
    mapsUrl = parsed.toString();
  }

  const validateSocialUrl = (raw: string, hosts: string[], errorCode: string): string | null => {
    if (!raw) return null;
    const parsed = parseHttpUrl(raw);
    const host = parsed?.hostname.toLowerCase().replace(/^www\./, "") ?? "";
    if (!parsed || parsed.protocol !== "https:" ||
        !hosts.some((allowed) => host === allowed || host.endsWith("." + allowed))) {
      redirect("/dealer/dashboard?error=" + errorCode);
    }
    return parsed.toString();
  };
  const instagramUrl = validateSocialUrl(instagramUrlRaw, ["instagram.com"], "site_instagram");
  const facebookUrl = validateSocialUrl(facebookUrlRaw, ["facebook.com", "fb.com"], "site_facebook");
  const tiktokUrl = validateSocialUrl(tiktokUrlRaw, ["tiktok.com"], "site_tiktok");

  const defaultTheme = { primary: "#17324d", accent: "#d7a84b", background: "#f4f6f8", text: "#17243a" };
  let siteTheme = defaultTheme;
  try {
    const parsed = JSON.parse(themeRaw || "{}");
    const isHex = (value: unknown) => typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
    if (!isHex(parsed.primary) || !isHex(parsed.accent) || !isHex(parsed.background) || !isHex(parsed.text)) {
      throw new Error("Invalid theme");
    }
    siteTheme = { primary: parsed.primary, accent: parsed.accent, background: parsed.background, text: parsed.text };
  } catch {
    redirect("/dealer/dashboard?error=site_theme");
  }

  if (siteName.length > 100) redirect("/dealer/dashboard?error=site_name");
  if (logoUrl) {
    const parsed = parseHttpUrl(logoUrl);
    let supabaseHost = "";
    try {
      supabaseHost = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").host;
    } catch {
      redirect("/dealer/dashboard?error=site_logo");
    }
    const expectedPath = `/storage/v1/object/public/vehicle-images/${dealer.id}/site/`;
    if (!parsed || parsed.protocol !== "https:" || parsed.host !== supabaseHost ||
        !parsed.pathname.includes(expectedPath)) {
      redirect("/dealer/dashboard?error=site_logo");
    }
  }

  const { error } = await supabase.from("dealers").update({
    site_name: siteName || null,
    app_url: appUrl,
    logo_url: logoUrl || null,
    maps_url: mapsUrl,
    instagram_url: instagramUrl,
    facebook_url: facebookUrl,
    tiktok_url: tiktokUrl,
    site_theme: siteTheme,
    updated_at: new Date().toISOString(),
  }).eq("id", dealer.id);
  if (error) {
    console.error("updateDealerSiteSettings failed:", error.message, error.code);
    redirect("/dealer/dashboard?error=site_save");
  }
  redirect("/dealer/dashboard?ok=site");
}

export async function addVehicle(formData: FormData) {
  const { supabase, dealer } = await getActiveDealer();
  const brand = String(formData.get("brand") ?? "").trim();
  const model = String(formData.get("model") ?? "").trim();
  const year = Number(formData.get("year"));
  const price = Number(formData.get("price_dzd"));
  const mileage = Number(formData.get("mileage_km") ?? 0);
  const fuel = String(formData.get("fuel") ?? "");
  const transmission = String(formData.get("transmission") ?? "");
  const condition = String(formData.get("condition") ?? "");
  const category = String(formData.get("category") ?? "other");
  const description = String(formData.get("description") ?? "").trim();
  const wilayaId = Number(formData.get("wilaya_id"));
  const communeId = Number(formData.get("commune_id"));
  if (!brand || !model || !Number.isInteger(wilayaId) || wilayaId < 1 || !Number.isInteger(communeId) || communeId < 1 || !Number.isInteger(year) || year < 1950 || year > 2100 || !Number.isSafeInteger(price) || price < 0 || !Number.isSafeInteger(mileage) || mileage < 0) redirect("/dealer/dashboard?error=vehicle");
  if (!["essence","diesel","gpl","hybrid","electric"].includes(fuel) || !["manual","automatic"].includes(transmission) || !["new","used"].includes(condition) || !["SUV","Berline","Citadine","Utilitaire","Pickup","other"].includes(category)) redirect("/dealer/dashboard?error=vehicle");
  const [{ data: wilaya }, { data: commune }] = await Promise.all([
    supabase.from("wilayas").select("id").eq("id", wilayaId).eq("is_active", true).maybeSingle(),
    supabase.from("communes").select("id").eq("id", communeId).eq("wilaya_id", wilayaId).eq("is_active", true).maybeSingle(),
  ]);
  if (!wilaya || !commune) redirect("/dealer/dashboard?error=vehicle");
  const { error } = await supabase.from("vehicles").insert({ dealer_id: dealer.id, brand, model, year, price_dzd: price, mileage_km: mileage, fuel, transmission, condition, category, description: description || null, wilaya_id: wilayaId, commune_id: communeId, status: "draft" });
  if (error) redirect("/dealer/dashboard?error=vehicle");
  redirect("/dealer/dashboard?ok=1");
}


export async function updateVehicle(formData: FormData) {
  const { supabase, dealer } = await getActiveDealer();
  const id = String(formData.get("vehicle_id") ?? "").trim();
  const brand = String(formData.get("brand") ?? "").trim();
  const model = String(formData.get("model") ?? "").trim();
  const year = Number(formData.get("year"));
  const price = Number(formData.get("price_dzd"));
  const mileage = Number(formData.get("mileage_km") ?? 0);
  const fuel = String(formData.get("fuel") ?? "");
  const transmission = String(formData.get("transmission") ?? "");
  const condition = String(formData.get("condition") ?? "");
  const category = String(formData.get("category") ?? "other");
  const description = String(formData.get("description") ?? "").trim();
  const wilayaId = Number(formData.get("wilaya_id"));
  const communeId = Number(formData.get("commune_id"));

  if (!id || !brand || !model || !Number.isInteger(year) || year < 1950 || year > 2100 ||
      !Number.isSafeInteger(price) || price < 0 || !Number.isSafeInteger(mileage) || mileage < 0 ||
      !Number.isInteger(wilayaId) || wilayaId < 1 || !Number.isInteger(communeId) || communeId < 1) {
    redirect("/dealer/dashboard?error=update");
  }
  if (!["essence","diesel","gpl","hybrid","electric"].includes(fuel) ||
      !["manual","automatic"].includes(transmission) ||
      !["new","used"].includes(condition) ||
      !["SUV","Berline","Citadine","Utilitaire","Pickup","other"].includes(category)) {
    redirect("/dealer/dashboard?error=update");
  }

  const [{ data: wilaya }, { data: commune }] = await Promise.all([
    supabase.from("wilayas").select("id").eq("id", wilayaId).eq("is_active", true).maybeSingle(),
    supabase.from("communes").select("id").eq("id", communeId).eq("wilaya_id", wilayaId).eq("is_active", true).maybeSingle(),
  ]);
  if (!wilaya || !commune) redirect("/dealer/dashboard?error=update");

  const { error } = await supabase.from("vehicles").update({
    brand, model, year, price_dzd: price, mileage_km: mileage, fuel, transmission,
    condition, category, description: description || null, wilaya_id: wilayaId,
    commune_id: communeId, updated_at: new Date().toISOString(),
  }).eq("id", id).eq("dealer_id", dealer.id);
  if (error) redirect("/dealer/dashboard?error=update");
  redirect("/dealer/dashboard?ok=1");
}

export async function updateVehicleStatus(formData: FormData) {
  const { supabase, dealer } = await getActiveDealer();
  const id = String(formData.get("vehicle_id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !["draft","published"].includes(status)) redirect("/dealer/dashboard?error=status");
  const { error } = await supabase.from("vehicles").update({ status, updated_at: new Date().toISOString() }).eq("id", id).eq("dealer_id", dealer.id);
  if (error) redirect("/dealer/dashboard?error=status");
  redirect("/dealer/dashboard?ok=1");
}

export async function deleteVehicle(formData: FormData) {
  const { supabase, dealer } = await getActiveDealer();
  const id = String(formData.get("vehicle_id") ?? "");
  if (!id) redirect("/dealer/dashboard?error=delete");
  const { error } = await supabase.from("vehicles").delete().eq("id", id).eq("dealer_id", dealer.id);
  if (error) redirect("/dealer/dashboard?error=delete");
  redirect("/dealer/dashboard?ok=1");
}

export async function updateLeadStatus(formData: FormData) {
  const { supabase, dealer } = await getActiveDealer();
  const id = String(formData.get("lead_id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !["new","contacted","closed"].includes(status)) redirect("/dealer/dashboard?error=lead");
  const { error } = await supabase.from("leads").update({ status }).eq("id", id).eq("dealer_id", dealer.id);
  if (error) redirect("/dealer/dashboard?error=lead");
  redirect("/dealer/dashboard?ok=1");
}
