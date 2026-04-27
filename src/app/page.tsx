import Link from "next/link";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { Hero } from "@/components/site/hero";
import { CategoryCards } from "@/components/site/category-cards";
import { ProductCard } from "@/components/catalog/product-card";
import { Button } from "@/components/ui/button";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ProductWithImages } from "@/lib/types";

export const dynamic = "force-dynamic";

async function fetchRecent(): Promise<ProductWithImages[]> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("products")
      .select(
        `id, name, description, category_id, subcategory_id, visible, created_at, updated_at,
         images:product_images(id, product_id, storage_path, sort_order, created_at),
         subcategory:subcategories(id, name, slug),
         category:categories(id, name)`,
      )
      .eq("visible", true)
      .order("created_at", { ascending: false })
      .limit(8);
    if (error) return [];
    return (data ?? []).map((p) => ({
      ...p,
      images: (p.images ?? []).sort(
        (a: { sort_order: number }, b: { sort_order: number }) =>
          a.sort_order - b.sort_order,
      ),
    })) as unknown as ProductWithImages[];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const recent = await fetchRecent();

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <CategoryCards />

        {recent.length > 0 && (
          <section className="container-app pb-16">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[color:var(--brand-blue-dark)]">
                  Recientes
                </p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">
                  Últimas prendas agregadas
                </h2>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/categoria/mujeres">Ver todo</Link>
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {recent.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
