import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { CategoryTabs } from "@/components/catalog/category-tabs";
import { CatalogControls } from "@/components/catalog/catalog-controls";
import { ProductCard } from "@/components/catalog/product-card";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Category, ProductWithImages, Subcategory } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_CATEGORIES = new Set(["mujeres", "hombres", "ninos"]);

type Search = { sub?: string; q?: string };

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Search>;
}) {
  const { id } = await params;
  const { sub, q } = await searchParams;

  if (!VALID_CATEGORIES.has(id)) notFound();

  const supabase = await createSupabaseServerClient();

  const [categoryRes, subcategoriesRes] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, sort_order")
      .eq("id", id)
      .single(),
    supabase
      .from("subcategories")
      .select("id, category_id, name, slug, sort_order, created_at")
      .eq("category_id", id)
      .order("sort_order"),
  ]);

  if (categoryRes.error || !categoryRes.data) notFound();
  const category = categoryRes.data as Category;
  const subcategories = (subcategoriesRes.data ?? []) as Subcategory[];

  let productsQuery = supabase
    .from("products")
    .select(
      `id, name, description, category_id, subcategory_id, visible, created_at, updated_at,
       images:product_images(id, product_id, storage_path, sort_order, created_at),
       subcategory:subcategories(id, name, slug),
       category:categories(id, name)`,
    )
    .eq("category_id", id)
    .eq("visible", true)
    .order("created_at", { ascending: false });

  if (sub) {
    const matched = subcategories.find((s) => s.slug === sub);
    if (matched) productsQuery = productsQuery.eq("subcategory_id", matched.id);
  }
  if (q) productsQuery = productsQuery.ilike("name", `%${q}%`);

  const { data: productsData } = await productsQuery;
  const products = ((productsData ?? []).map((p) => ({
    ...p,
    images: (p.images ?? []).sort(
      (a: { sort_order: number }, b: { sort_order: number }) =>
        a.sort_order - b.sort_order,
    ),
  })) as unknown) as ProductWithImages[];

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="border-b border-[color:var(--border)] bg-surface">
          <div className="container-app py-8">
            <p className="text-xs font-medium uppercase tracking-wider text-[color:var(--muted-foreground)]">
              Catálogo
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              Prendas para {category.name.toLowerCase()}
            </h1>
            <div className="mt-6">
              <CategoryTabs active={category.id} />
            </div>
          </div>
        </section>

        <section className="container-app py-8">
          <CatalogControls subcategories={subcategories} />

          <div className="mt-8">
            {products.length === 0 ? (
              <EmptyState query={q} sub={sub} />
            ) : (
              <>
                <p className="text-xs text-[color:var(--muted-foreground)] mb-3">
                  {products.length} {products.length === 1 ? "prenda" : "prendas"}
                </p>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {products.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function EmptyState({ query, sub }: { query?: string; sub?: string }) {
  return (
    <div className="rounded-[var(--radius)] border border-dashed border-[color:var(--border)] bg-surface px-6 py-16 text-center">
      <p className="text-sm font-medium">No encontramos prendas todavía</p>
      <p className="mt-1 text-sm text-[color:var(--muted-foreground)]">
        {query
          ? `Sin resultados para "${query}".`
          : sub
            ? "Esta subcategoría aún no tiene prendas publicadas."
            : "Aún no hay prendas publicadas en esta categoría."}
      </p>
    </div>
  );
}
