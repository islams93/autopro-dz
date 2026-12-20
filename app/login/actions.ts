"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) redirect("/login?error=missing");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) redirect("/login?error=invalid");

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) redirect("/login?error=invalid");

  const adminSupabase = createAdminClient();
  const { data: adminRole } = await adminSupabase
    .from("admin_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminRole && ["super_admin", "admin"].includes(adminRole.role)) {
    redirect("/admin");
  }

  const { data: dealer } = await supabase
    .from("dealers")
    .select("id,is_active")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (dealer?.is_active) redirect("/dealer/dashboard");

  await supabase.auth.signOut();
  redirect("/login?error=inactive");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
