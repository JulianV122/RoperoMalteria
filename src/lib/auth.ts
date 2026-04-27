import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export async function getSessionProfile(): Promise<Profile | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, role, created_at")
    .eq("id", user.id)
    .maybeSingle();

  return (profile as Profile) ?? null;
}

export async function requireEditor(): Promise<Profile> {
  const profile = await getSessionProfile();
  if (!profile) throw new Error("No autenticado");
  if (profile.role !== "admin" && profile.role !== "editor") {
    throw new Error("Sin permisos");
  }
  return profile;
}

export async function requireAdmin(): Promise<Profile> {
  const profile = await getSessionProfile();
  if (!profile || profile.role !== "admin") {
    throw new Error("Solo administradores");
  }
  return profile;
}
