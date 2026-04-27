"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireEditor } from "@/lib/auth";

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function createSubcategory(input: {
  category_id: string;
  name: string;
}) {
  await requireEditor();
  const name = input.name.trim();
  if (!name) throw new Error("El nombre es obligatorio");
  if (!input.category_id) throw new Error("Selecciona una categoría");

  const supabase = await createSupabaseServerClient();
  const slug = slugify(name);
  if (!slug) throw new Error("Nombre inválido");

  const { error } = await supabase.from("subcategories").insert({
    category_id: input.category_id,
    name,
    slug,
  });
  if (error) {
    if (error.code === "23505") throw new Error("Ya existe una subcategoría con ese nombre");
    throw new Error(error.message);
  }
  revalidatePath("/", "layout");
}

export async function updateSubcategory(id: string, name: string) {
  await requireEditor();
  const trimmed = name.trim();
  if (!trimmed) throw new Error("El nombre es obligatorio");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("subcategories")
    .update({ name: trimmed, slug: slugify(trimmed) })
    .eq("id", id);
  if (error) {
    if (error.code === "23505") throw new Error("Ya existe una subcategoría con ese nombre");
    throw new Error(error.message);
  }
  revalidatePath("/", "layout");
}

export async function deleteSubcategory(id: string) {
  await requireEditor();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("subcategories").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}
