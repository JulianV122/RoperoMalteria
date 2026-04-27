import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ProductWithImages } from "@/lib/types";
import { ProductsTable } from "./products-table";

export const dynamic = "force-dynamic";

type Search = { q?: string; cat?: string; vis?: string };

export default async function ProductsListPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const { q, cat, vis } = await searchParams;
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("products")
    .select(
      `id, name, description, category_id, subcategory_id, visible, created_at, updated_at,
       images:product_images(id, product_id, storage_path, sort_order, created_at),
       subcategory:subcategories(id, name, slug),
       category:categories(id, name)`,
    )
    .order("created_at", { ascending: false });

  if (q) query = query.ilike("name", `%${q}%`);
  if (cat) query = query.eq("category_id", cat);
  if (vis === "visible") query = query.eq("visible", true);
  if (vis === "oculto") query = query.eq("visible", false);

  const { data } = await query;
  const products = ((data ?? []).map((p) => ({
    ...p,
    images: (p.images ?? []).sort(
      (a: { sort_order: number }, b: { sort_order: number }) =>
        a.sort_order - b.sort_order,
    ),
  })) as unknown) as ProductWithImages[];

  return (
    <div className="container-app py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Productos</h1>
          <p className="text-sm text-[color:var(--muted-foreground)]">
            {products.length} {products.length === 1 ? "prenda" : "prendas"}
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/productos/nuevo">
            <Plus /> Nueva prenda
          </Link>
        </Button>
      </div>

      <div className="mt-6">
        <ProductsTable products={products} initialQuery={q ?? ""} initialCategory={cat ?? ""} initialVis={vis ?? ""} />
      </div>
    </div>
  );
}
