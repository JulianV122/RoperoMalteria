import Image from "next/image";
import Link from "next/link";
import { Heart, Menu, Search, ShieldCheck, UserRound } from "lucide-react";
import { CATEGORY_NAV, categorySubcategoryHref } from "@/lib/catalog";

const NAV = [
  { href: "/", label: "Inicio" },
  ...CATEGORY_NAV.map((category) => ({
    href: category.href,
    label: category.label,
    category,
  })),
  { href: "#categorias", label: "Catálogo" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-black/10 bg-white/95 backdrop-blur">
      <div className="flex h-[76px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 rounded-md focus-ring">
          <Image
            src="/logoMalteria.png"
            alt="Logo Institución Educativa Maltería"
            width={52}
            height={52}
            className="size-12 rounded-full border border-black/10 bg-white object-cover shadow-sm"
            priority
          />
          <div className="hidden leading-tight sm:block">
            <p className="text-[15px] font-semibold tracking-tight">
              Ropero de Corazones
            </p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--muted-foreground)]">
              I.E. Maltería
            </p>
          </div>
        </Link>

        <nav
          aria-label="Navegación principal"
          className="hidden h-full items-center justify-center lg:flex"
        >
          {NAV.map((item) => (
            <div key={item.href} className="group/item flex h-full items-center">
              <Link
                href={item.href}
                className="flex h-full items-center px-4 text-[15px] font-medium uppercase tracking-wide text-foreground transition-colors hover:text-[color:var(--brand-green)] focus-ring"
              >
                {item.label}
              </Link>
              {"category" in item && (
                <div className="absolute left-1/2 top-[76px] hidden w-[min(920px,calc(100vw-3rem))] -translate-x-1/2 border border-black/5 bg-white p-7 shadow-2xl shadow-black/15 group-hover/item:block group-focus-within/item:block">
                  <div className="grid grid-cols-[1fr_1fr_1.35fr] gap-8">
                    <div className="grid gap-4">
                      {item.category.featured.slice(0, 4).map(([label, slug]) => (
                        <MegaLink
                          key={label}
                          href={categorySubcategoryHref(item.category.href, slug)}
                        >
                          {label}
                        </MegaLink>
                      ))}
                    </div>
                    <div className="grid content-start gap-4">
                      {item.category.featured.slice(4).map(([label, slug]) => (
                        <MegaLink
                          key={label}
                          href={categorySubcategoryHref(item.category.href, slug)}
                        >
                          {label}
                        </MegaLink>
                      ))}
                    </div>
                    <Link
                      href={item.category.href}
                      className="relative min-h-56 overflow-hidden rounded-[var(--radius)] bg-[color:var(--brand-cream)] focus-ring"
                    >
                      <Image
                        src={item.category.image}
                        alt={`Selección ${item.category.label.toLowerCase()} del ropero escolar`}
                        fill
                        sizes="390px"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/62 via-black/5 to-transparent" />
                      <p className="absolute bottom-4 left-4 text-sm font-medium uppercase tracking-wide text-white">
                        Selección {item.category.label.toLowerCase()}
                      </p>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <span className="inline-flex h-9 items-center gap-2 rounded-full border border-black/15 px-3 text-sm">
            <ShieldCheck className="size-4" />
            Manizales
          </span>
          <IconLink href="/categoria/mujeres" label="Buscar">
            <Search className="size-5" />
          </IconLink>
          <IconLink href="/login" label="Acceso staff">
            <UserRound className="size-5" />
          </IconLink>
          <IconLink href="/categoria/mujeres" label="Favoritos">
            <Heart className="size-5" />
          </IconLink>
        </div>

        <details className="relative md:hidden">
          <summary
            aria-label="Abrir menú"
            className="list-none cursor-pointer rounded-md p-2 hover:bg-muted focus-ring [&::-webkit-details-marker]:hidden"
          >
            <Menu className="size-6" />
          </summary>
          <div className="absolute right-0 top-full mt-3 max-h-[80vh] w-72 overflow-y-auto border border-black/10 bg-white p-2 shadow-xl">
            {NAV.map((item) => (
              <div key={item.href}>
                <Link
                  href={item.href}
                  className="block rounded-[var(--radius)] px-4 py-3 text-sm font-medium uppercase tracking-wide hover:bg-muted"
                >
                  {item.label}
                </Link>
                {"category" in item && (
                  <div className="mb-2 grid gap-1 px-4">
                    {item.category.featured.slice(0, 5).map(([label, slug]) => (
                      <Link
                        key={label}
                        href={categorySubcategoryHref(item.category.href, slug)}
                        className="text-xs uppercase tracking-wide text-[color:var(--muted-foreground)]"
                      >
                        {label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </details>
      </div>
    </header>
  );
}

function MegaLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="text-sm uppercase tracking-wide text-[color:var(--muted-foreground)] transition hover:text-foreground"
    >
      {children}
    </Link>
  );
}

function IconLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className="grid size-10 place-items-center rounded-full text-foreground transition hover:bg-muted focus-ring"
    >
      {children}
    </Link>
  );
}
