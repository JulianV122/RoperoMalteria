import Link from "next/link";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import type { ProductWithImages } from "@/lib/types";
import { publicImageUrl } from "@/lib/storage";

export function ProductCard({ product }: { product: ProductWithImages }) {
  const cover = product.images[0]?.storage_path;
  return (
    <Link
      href={`/producto/${product.id}`}
      className="group block overflow-hidden rounded-[var(--radius)] border border-[color:var(--border)] bg-surface transition-shadow hover:shadow-md focus-ring"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-muted">
        {cover ? (
          <Image
            src={publicImageUrl(cover)}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[color:var(--muted-foreground)]">
            <ImageOff className="size-8" />
          </div>
        )}
      </div>
      <div className="p-3">
        <p className="text-sm font-medium text-foreground line-clamp-1">
          {product.name}
        </p>
        <p className="mt-0.5 text-xs text-[color:var(--muted-foreground)] line-clamp-1">
          {product.subcategory?.name ?? "Sin subcategoría"}
        </p>
      </div>
    </Link>
  );
}
