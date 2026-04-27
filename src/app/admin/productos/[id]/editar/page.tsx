import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { ProductForm } from "../../product-form";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Category, Subcategory } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  const [{ data: product }, { data: cats }, { data: subs }, { data: imgs }] =
    await Promise.all([
      supabase
        .from("products")
        .select("id, name, description, category_id, subcategory_id, visible")
        .eq("id", id)
        .maybeSingle(),
      supabase
        .from("categories")
        .select("id, name, sort_order")
        .order("sort_order"),
      supabase
        .from("subcategories")
        .select("id, category_id, name, slug, sort_order, created_at")
        .order("sort_order"),
      supabase
        .from("product_images")
        .select("id, storage_path, sort_order")
        .eq("product_id", id)
        .order("sort_order"),
    ]);

  if (!product) notFound();

  return (
    <div className="container-app py-8 max-w-4xl">
      <Link
        href="/admin/productos"
        className="inline-flex items-center gap-1 text-sm text-[color:var(--muted-foreground)] hover:text-foreground focus-ring rounded"
      >
        <ChevronLeft className="size-4" /> Volver a productos
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Editar prenda</h1>
      <p className="text-sm text-[color:var(--muted-foreground)] mb-6">
        Actualiza información o reordena las fotos.
      </p>
      <ProductForm
        categories={(cats ?? []) as Category[]}
        subcategories={(subs ?? []) as Subcategory[]}
        initial={{
          id: product.id,
          name: product.name,
          description: product.description,
          category_id: product.category_id,
          subcategory_id: product.subcategory_id,
          visible: product.visible,
          images: (imgs ?? []).map((i) => ({
            id: i.id,
            storage_path: i.storage_path,
          })),
        }}
      />
    </div>
  );
}
