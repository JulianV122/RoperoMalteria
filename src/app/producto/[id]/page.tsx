import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Heart, Shirt, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { ProductGallery } from "@/components/catalog/product-gallery";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
      <main className="flex-1 bg-[color:var(--background)]">
        <section className="container-app py-8 md:py-12">
          <Link
            href={categoryHref}
            className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[color:var(--muted-foreground)] shadow-sm transition hover:text-foreground focus-ring"
          >
            <ArrowLeft className="size-4" />
            Volver a {product.category?.name ?? "catálogo"}
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(380px,0.8fr)] lg:items-start">
            <ProductGallery
              paths={product.images.map((i) => i.storage_path)}
              alt={product.name}
            />

            <aside className="lg:sticky lg:top-28">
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

              <p className="mt-7 text-xs font-semibold uppercase tracking-[0.28em] text-[color:var(--brand-gold)]">
                Prenda disponible
              </p>
              <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
                {product.name}
              </h1>

              {product.description ? (
                <p className="mt-5 whitespace-pre-line text-base leading-8 text-foreground/78">
                  {product.description}
                </p>
              ) : (
                <p className="mt-5 text-sm italic text-[color:var(--muted-foreground)]">
                  Sin descripción.
                </p>
              )}

              <div className="mt-8 grid gap-3 border-y border-[color:var(--border)] py-6 text-sm">
                <InfoRow icon={<Shirt className="size-4" />} label="Estado">
                  Revisada por el ropero
                </InfoRow>
                <InfoRow icon={<Sparkles className="size-4" />} label="Registro">
                  Disponible en catálogo
                </InfoRow>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="h-12 flex-1 rounded-[var(--radius)] bg-foreground text-background hover:bg-foreground/90"
                >
                  <Link href="/login">Gestionar prenda</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-12 rounded-[var(--radius)] border-foreground/20 bg-white"
                >
                  <Link href={categoryHref}>
                    <Heart className="size-4" />
                    Seguir explorando
                  </Link>
                </Button>
              </div>

              <div className="mt-6 rounded-[var(--radius)] bg-white p-5 text-sm leading-6 text-[color:var(--muted-foreground)] shadow-sm">
                <p className="font-semibold text-foreground">
                  ¿Te interesa esta prenda?
                </p>
                <p className="mt-1">
                  Comunícate con la coordinación del Ropero de Corazones en la
                  I.E. Maltería para coordinar la entrega.
                </p>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function InfoRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="inline-flex items-center gap-2 text-[color:var(--muted-foreground)]">
        {icon}
        {label}
      </span>
      <span className="font-medium text-foreground">{children}</span>
    </div>
  );
}
