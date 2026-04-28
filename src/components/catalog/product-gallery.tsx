"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";
import { publicImageUrl } from "@/lib/storage";
import { cn } from "@/lib/utils";

export function ProductGallery({
  paths,
  alt,
}: {
  paths: string[];
  alt: string;
}) {
  const [active, setActive] = useState(0);

  if (paths.length === 0) {
    return (
      <div className="grid aspect-[3/4] w-full place-items-center rounded-[var(--radius)] border border-[color:var(--border)] bg-muted text-[color:var(--muted-foreground)]">
        <ImageOff className="size-10" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[var(--radius)] border border-[color:var(--border)] bg-surface shadow-sm">
        <Image
          key={paths[active]}
          src={publicImageUrl(paths[active])}
          alt={alt}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, 50vw"
          priority
          className="object-cover"
        />
      </div>
      {paths.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {paths.map((path, i) => (
            <button
              key={path}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Ver foto ${i + 1}`}
              className={cn(
                "relative size-16 shrink-0 overflow-hidden rounded-[var(--radius)] border bg-surface focus-ring",
                i === active
                  ? "border-[color:var(--brand-green)] ring-2 ring-[color:var(--ring)]"
                  : "border-[color:var(--border)] opacity-80 hover:opacity-100",
              )}
            >
              <Image
                src={publicImageUrl(path)}
                alt=""
                fill
                unoptimized
                sizes="64px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
