import Link from "next/link";
import { Menu, Heart } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/categoria/mujeres", label: "Mujeres" },
  { href: "/categoria/hombres", label: "Hombres" },
  { href: "/categoria/ninos", label: "Niños" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-[color:var(--border)] bg-surface/85 backdrop-blur">
      <div className="container-app flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 focus-ring rounded-md">
          <div className="grid size-9 place-items-center rounded-full bg-[color:var(--brand-green)] text-white shadow-sm">
            <Heart className="size-4 fill-current" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight text-foreground">
              Ropero de Corazones
            </p>
            <p className="text-[11px] text-[color:var(--muted-foreground)]">
              I.E. Maltería
            </p>
          </div>
        </Link>

        <nav aria-label="Categorías" className="hidden md:flex items-center gap-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground hover:bg-muted focus-ring",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <details className="md:hidden relative">
          <summary
            aria-label="Abrir menú"
            className="list-none cursor-pointer rounded-md p-2 hover:bg-muted focus-ring [&::-webkit-details-marker]:hidden"
          >
            <Menu className="size-5" />
          </summary>
          <div className="absolute right-0 top-full mt-2 w-44 rounded-[var(--radius)] border border-[color:var(--border)] bg-surface shadow-lg p-1.5">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-md px-3 py-2 text-sm hover:bg-muted"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </details>
      </div>
    </header>
  );
}
