import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { ProductGallery } from "@/components/catalog/product-gallery";
import { Badge } from "@/components/ui/badge";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ProductWithImages } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `id, name, description, category_id, subcategory_id, visible, created_at, updated_at,
       images:product_images(id, product_id, storage_path, sort_order, created_at),
       subcategory:subcategories(id, name, slug),
       category:categories(id, name)`,
    )
    .eq("id", id)
    .eq("visible", true)
    .maybeSingle();

  if (error || !data) notFound();

  const product = {
    ...data,
    images: (data.images ?? []).sort(
      (a: { sort_order: number }, b: { sort_order: number }) =>
        a.sort_order - b.sort_order,
    ),
  } as unknown as ProductWithImages;

  const categoryHref = `/categoria/${product.category_id}`;
  const subHref = product.subcategory
    ? `${categoryHref}?sub=${product.subcategory.slug}`
    : categoryHref;

  return (
    <>
      <SiteHeader />
      <main className="flex-1 container-app py-8">
        <Link
          href={categoryHref}
          className="inline-flex items-center gap-1 text-sm text-[color:var(--muted-foreground)] hover:text-foreground focus-ring rounded"
        >
          <ChevronLeft className="size-4" />
          Volver a {product.category?.name ?? "catálogo"}
        </Link>

        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <ProductGallery
            paths={product.images.map((i) => i.storage_path)}
            alt={product.name}
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.category && (
                <Link href={categoryHref}>
                  <Badge variant="green">{product.category.name}</Badge>
                </Link>
              )}
              {product.subcategory && (
                <Link href={subHref}>
                  <Badge variant="blue">{product.subcategory.name}</Badge>
                </Link>
              )}
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
              {product.name}
            </h1>
            {product.description ? (
              <p className="mt-4 text-base leading-relaxed text-foreground/80 whitespace-pre-line">
                {product.description}
              </p>
            ) : (
              <p className="mt-4 text-sm text-[color:var(--muted-foreground)] italic">
                Sin descripción.
              </p>
            )}

            <div className="mt-8 rounded-[var(--radius)] border border-[color:var(--border)] bg-[color:var(--brand-cream)]/50 p-4 text-sm text-foreground/80">
              <p className="font-medium text-foreground">¿Te interesa esta prenda?</p>
              <p className="mt-1 text-[color:var(--muted-foreground)]">
                Comunícate con la coordinación del Ropero de Corazones en la
                I.E. Maltería para coordinar la entrega.
              </p>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
