"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth";

export async function createEditor(input: {
  email: string;
  password: string;
  role: "admin" | "editor";
}) {
  const me = await requireAdmin();
  const email = input.email.trim().toLowerCase();
  if (!email) throw new Error("Email obligatorio");
  if (!input.password || input.password.length < 8) {
    throw new Error("La contraseña debe tener al menos 8 caracteres");
  }

  const admin = createSupabaseAdminClient();
  const { data: created, error } = await admin.auth.admin.createUser({
    email,
    password: input.password,
    email_confirm: true,
  });
  if (error) throw new Error(error.message);
  if (!created.user) throw new Error("No se pudo crear el usuario");

  // El trigger handle_new_user crea el profile con rol "editor".
  // Si pidieron admin, lo elevamos.
  if (input.role === "admin") {
    const { error: roleErr } = await admin
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", created.user.id);
    if (roleErr) {
      // Limpieza: si falló el role bump, dejamos al menos el profile actualizado a editor.
      // No borramos la cuenta para no perderla en silencio.
      throw new Error(`Usuario creado, pero falló asignar rol: ${roleErr.message}`);
    }
  }

  revalidatePath("/admin/usuarios");
  return { id: created.user.id, email, role: input.role, createdBy: me.email };
}

export async function deleteUser(id: string) {
  const me = await requireAdmin();
  if (id === me.id) throw new Error("No puedes eliminar tu propio usuario");

  const admin = createSupabaseAdminClient();
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/usuarios");
}

export async function changeRole(id: string, role: "admin" | "editor") {
  const me = await requireAdmin();
  if (id === me.id && role !== "admin") {
    throw new Error("No puedes quitarte tu propio rol de admin");
  }
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("profiles").update({ role }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/usuarios");
}
