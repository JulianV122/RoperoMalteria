import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Category, Subcategory } from "@/lib/types";
import { SubcategoryManager } from "./subcategory-manager";

export const dynamic = "force-dynamic";

export default async function SubcategoriesPage() {
  const supabase = await createSupabaseServerClient();
  const [{ data: cats }, { data: subs }, productCounts] = await Promise.all([
    supabase.from("categories").select("id, name, sort_order").order("sort_order"),
    supabase
      .from("subcategories")
      .select("id, category_id, name, slug, sort_order, created_at")
      .order("name"),
    supabase.from("products").select("subcategory_id"),
  ]);

  const counts = new Map<string, number>();
  for (const row of productCounts.data ?? []) {
    if (row.subcategory_id)
      counts.set(row.subcategory_id, (counts.get(row.subcategory_id) ?? 0) + 1);
  }

  return (
    <div className="container-app py-8 max-w-4xl">
      <h1 className="text-2xl font-semibold tracking-tight">Subcategorías</h1>
      <p className="text-sm text-[color:var(--muted-foreground)]">
        Agrega o elimina los tipos de prenda de cada categoría.
      </p>
      <div className="mt-6">
        <SubcategoryManager
          categories={(cats ?? []) as Category[]}
          subcategories={(subs ?? []) as Subcategory[]}
          productCounts={Object.fromEntries(counts)}
        />
      </div>
    </div>
  );
}
