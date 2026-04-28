import Image from "next/image";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { CategoryTabs } from "@/components/catalog/category-tabs";
import { CatalogControls } from "@/components/catalog/catalog-controls";
import { ProductCard } from "@/components/catalog/product-card";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CATEGORY_NAV } from "@/lib/catalog";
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
  const categoryNav = CATEGORY_NAV.find((item) => item.id === category.id);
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
        <section className="relative overflow-hidden bg-black text-white">
          <Image
            src={categoryNav?.image ?? "/ropero-escolar-hero.png"}
            alt=""
            fill
            loading="eager"
            sizes="100vw"
            className="object-cover opacity-45"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/15" />
          <div className="container-app relative py-12 md:py-16">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white/62">
              Catálogo
            </p>
            <div className="mt-3 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <h1 className="editorial-title text-5xl font-semibold leading-none md:text-7xl">
                  Prendas para {categoryLabel(category)}
                </h1>
                <p className="mt-5 max-w-2xl text-sm leading-6 text-white/76 md:text-base">
                  Selecciona una subcategoría o busca por nombre para encontrar
                  piezas disponibles del ropero escolar.
                </p>
              </div>
              <div className="w-full max-w-xl">
                <CategoryTabs active={category.id} />
              </div>
            </div>
          </div>
        </section>

        <section className="container-app py-10 md:py-12">
          <CatalogControls subcategories={subcategories} />

          <div className="mt-9">
            {products.length === 0 ? (
              <EmptyState query={q} sub={sub} />
            ) : (
              <>
                <div className="mb-5 flex items-center justify-between gap-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted-foreground)]">
                    {products.length}{" "}
                    {products.length === 1 ? "prenda" : "prendas"} disponibles
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4">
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

function categoryLabel(category: Category) {
  if (category.id === "ninos") return "niños";
  return category.name.toLowerCase();
}

function EmptyState({ query, sub }: { query?: string; sub?: string }) {
  return (
    <div className="border border-dashed border-[color:var(--border)] bg-white px-6 py-16 text-center shadow-sm">
      <p className="text-base font-semibold">No encontramos prendas todavía</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[color:var(--muted-foreground)]">
        {query
          ? `Sin resultados para "${query}".`
          : sub
            ? "Esta subcategoría aún no tiene prendas publicadas."
            : "Aún no hay prendas publicadas en esta categoría."}
      </p>
    </div>
  );
}
