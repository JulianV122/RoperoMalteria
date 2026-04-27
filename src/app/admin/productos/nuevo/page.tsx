import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { ProductForm } from "../product-form";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Category, Subcategory } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const supabase = await createSupabaseServerClient();
  const [{ data: cats }, { data: subs }] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, sort_order")
      .order("sort_order"),
    supabase
      .from("subcategories")
      .select("id, category_id, name, slug, sort_order, created_at")
      .order("sort_order"),
  ]);

  return (
    <div className="container-app py-8 max-w-4xl">
      <Link
        href="/admin/productos"
        className="inline-flex items-center gap-1 text-sm text-[color:var(--muted-foreground)] hover:text-foreground focus-ring rounded"
      >
        <ChevronLeft className="size-4" /> Volver a productos
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Nueva prenda</h1>
      <p className="text-sm text-[color:var(--muted-foreground)] mb-6">
        Completa la información y sube las fotos.
      </p>
      <ProductForm
        categories={(cats ?? []) as Category[]}
        subcategories={(subs ?? []) as Subcategory[]}
      />
    </div>
  );
}
