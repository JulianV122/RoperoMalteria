"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireEditor } from "@/lib/auth";

type ImageInput = { storage_path: string; sort_order: number };

export type ProductFormInput = {
  name: string;
  description?: string;
  category_id: string;
  subcategory_id?: string | null;
  visible: boolean;
  images: ImageInput[];
};

export async function createProduct(input: ProductFormInput) {
  await requireEditor();
  const supabase = await createSupabaseServerClient();

  const { data: product, error } = await supabase
    .from("products")
    .insert({
      name: input.name.trim(),
      description: input.description?.trim() || null,
      category_id: input.category_id,
      subcategory_id: input.subcategory_id || null,
      visible: input.visible,
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  if (input.images.length > 0) {
    const { error: imgErr } = await supabase.from("product_images").insert(
      input.images.map((img) => ({
        product_id: product.id,
        storage_path: img.storage_path,
        sort_order: img.sort_order,
      })),
    );
    if (imgErr) throw new Error(imgErr.message);
  }

  revalidatePath("/", "layout");
  redirect("/admin/productos");
}

export async function updateProduct(
  id: string,
  input: ProductFormInput,
  removedImagePaths: string[],
) {
  await requireEditor();
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase
    .from("products")
    .update({
      name: input.name.trim(),
      description: input.description?.trim() || null,
      category_id: input.category_id,
      subcategory_id: input.subcategory_id || null,
      visible: input.visible,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);

  if (removedImagePaths.length > 0) {
    await supabase.storage.from("products").remove(removedImagePaths);
    await supabase
      .from("product_images")
      .delete()
      .eq("product_id", id)
      .in("storage_path", removedImagePaths);
  }

  // Replace all images with the new ordered list (existing rows get re-ordered,
  // new ones get inserted, missing ones already removed above).
  // Simpler: delete remaining rows then insert all.
  await supabase.from("product_images").delete().eq("product_id", id);
  if (input.images.length > 0) {
    const { error: imgErr } = await supabase.from("product_images").insert(
      input.images.map((img) => ({
        product_id: id,
        storage_path: img.storage_path,
        sort_order: img.sort_order,
      })),
    );
    if (imgErr) throw new Error(imgErr.message);
  }

  revalidatePath("/", "layout");
  redirect("/admin/productos");
}

export async function deleteProduct(id: string) {
  await requireEditor();
  const supabase = await createSupabaseServerClient();

  const { data: imgs } = await supabase
    .from("product_images")
    .select("storage_path")
    .eq("product_id", id);

  if (imgs && imgs.length > 0) {
    await supabase.storage.from("products").remove(imgs.map((i) => i.storage_path));
  }

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/", "layout");
}

export async function toggleVisibility(id: string, visible: boolean) {
  await requireEditor();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("products")
    .update({ visible })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}
