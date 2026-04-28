import Link from "next/link";
import Image from "next/image";
import { Heart, ImageOff } from "lucide-react";
import type { ProductWithImages } from "@/lib/types";
import { publicImageUrl } from "@/lib/storage";

export function ProductCard({ product }: { product: ProductWithImages }) {
  const cover = product.images[0]?.storage_path;

  return (
    <Link
      href={`/producto/${product.id}`}
      className="group block focus-ring"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[var(--radius)] bg-[color:var(--muted)] shadow-sm">
        {cover ? (
          <Image
            src={publicImageUrl(cover)}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-[color:var(--muted-foreground)]">
            <ImageOff className="size-9" />
            <span className="text-xs uppercase tracking-[0.2em]">
              Sin foto
            </span>
          </div>
        )}

        <div className="absolute left-3 top-3 rounded-sm bg-[color:var(--brand-rose)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
          Disponible
        </div>
        <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/92 text-foreground shadow-sm transition group-hover:text-[color:var(--brand-rose)]">
          <Heart className="size-4" />
        </span>
        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-white/94 px-4 py-3 text-sm font-medium text-foreground backdrop-blur transition group-hover:translate-y-0">
          Ver prenda
        </div>
      </div>

      <div className="pt-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="line-clamp-1 text-[15px] font-medium text-foreground">
              {product.name}
            </p>
            <p className="mt-1 line-clamp-1 text-xs uppercase tracking-[0.16em] text-[color:var(--muted-foreground)]">
              {product.subcategory?.name ?? "Sin subcategoría"}
            </p>
          </div>
          <div className="flex pt-1">
            <span className="size-4 rounded-full border border-white bg-[color:var(--brand-cream)] shadow-sm" />
            <span className="-ml-1 size-4 rounded-full border border-white bg-[color:var(--brand-green)] shadow-sm" />
          </div>
        </div>
      </div>
    </Link>
  );
}
