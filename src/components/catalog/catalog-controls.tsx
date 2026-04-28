"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useTransition, useEffect, useState, useRef } from "react";
import { Search, X } from "lucide-react";
import type { Subcategory } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Props = {
  subcategories: Subcategory[];
};

export function CatalogControls({ subcategories }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const subSlug = searchParams.get("sub") ?? "";
  const initialQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const lastQueryRef = useRef(initialQuery);

  function updateParam(key: string, value: string | null) {
    const params = new URLSearchParams(Array.from(searchParams.entries()));
    if (value && value.length > 0) params.set(key, value);
    else params.delete(key);
    const qs = params.toString();
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  useEffect(() => {
    const handler = setTimeout(() => {
      if (query !== lastQueryRef.current) {
        lastQueryRef.current = query;
        updateParam("q", query.trim() || null);
      }
    }, 300);
    return () => clearTimeout(handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[color:var(--muted-foreground)]" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar prendas por nombre..."
          className="h-12 rounded-[var(--radius)] border-foreground/15 bg-white pl-10 pr-9 text-base shadow-sm"
          aria-label="Buscar prendas"
        />
        {query && (
          <button
            type="button"
            aria-label="Limpiar búsqueda"
            onClick={() => setQuery("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[color:var(--muted-foreground)] hover:bg-muted hover:text-foreground focus-ring"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => updateParam("sub", null)}
          className={cn(
            "rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wide transition-colors focus-ring",
            !subSlug
              ? "border-foreground bg-foreground text-background"
              : "border-[color:var(--border)] bg-white text-[color:var(--muted-foreground)] hover:text-foreground",
          )}
        >
          Todas
        </button>
        {subcategories.map((sub) => {
          const isActive = sub.slug === subSlug;
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => updateParam("sub", isActive ? null : sub.slug)}
              className={cn(
                "rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wide transition-colors focus-ring",
                isActive
                  ? "border-foreground bg-foreground text-background"
                  : "border-[color:var(--border)] bg-white text-[color:var(--muted-foreground)] hover:text-foreground",
              )}
            >
              {sub.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
