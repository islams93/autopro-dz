"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function requireAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");

  const admin = createAdminClient();
  const { data: role } = await admin
    .from("admin_roles")
    .select("role")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (!role || !["super_admin", "admin"].includes(role.role)) {
    redirect("/login?error=inactive");
  }
  return admin;
}

export async function createDealer(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  let phone = String(formData.get("phone") ?? "").trim().replace(/[\\s()-]/g, "");

  if (!name || !email || password.length < 8 || !phone) {
    redirect("/admin?error=missing");
  }

  if (/^0[5-7][0-9]{8}$/.test(phone)) phone = "+213" + phone.slice(1);
  if (!/^\\+213[0-9]{9}$/.test(phone)) redirect("/admin?error=phone");

  const admin = await requireAdmin();

  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { dealer_name: name },
  });

  if (authError || !authData.user) {
    redirect("/admin?error=create-user");
  }

  const { error: dealerError } = await admin.from("dealers").insert({
    owner_id: authData.user.id,
    name,
    phone,
    is_active: false,
  });

  if (dealerError) {
    await admin.auth.admin.deleteUser(authData.user.id);
    redirect("/admin?error=create-dealer");
  }

  redirect("/admin?created=1");
}

export async function setDealerActive(formData: FormData) {
  const dealerId = String(formData.get("dealer_id") ?? "");
  const active = String(formData.get("active") ?? "") === "true";
  if (!dealerId) redirect("/admin?error=dealer-id");

  const admin = await requireAdmin();
  const { error } = await admin
    .from("dealers")
    .update({ is_active: active, updated_at: new Date().toISOString() })
    .eq("id", dealerId);

  if (error) redirect("/admin?error=update-dealer");
  redirect("/admin?updated=1");
}
