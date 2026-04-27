import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Profile } from "@/lib/types";
import { UserManager } from "./user-manager";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  try {
    await requireAdmin();
  } catch {
    redirect("/admin");
  }

  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("profiles")
    .select("id, email, role, created_at")
    .order("created_at", { ascending: false });

  const me = await requireAdmin();

  return (
    <div className="container-app py-8 max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight">Usuarios</h1>
      <p className="text-sm text-[color:var(--muted-foreground)]">
        Gestiona quién puede acceder al panel administrativo.
      </p>
      <div className="mt-6">
        <UserManager users={(data ?? []) as Profile[]} myId={me.id} />
      </div>
    </div>
  );
}
