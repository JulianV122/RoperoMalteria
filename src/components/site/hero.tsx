import Link from "next/link";
import { Heart, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-[color:var(--border)] bg-gradient-to-br from-[color:var(--brand-cream)] via-surface to-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-[color:var(--brand-green)]/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-[color:var(--brand-blue)]/10 blur-3xl"
      />
      <div className="container-app relative grid items-center gap-10 py-16 md:grid-cols-[1.1fr_1fr] md:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--brand-green)]/20 bg-white/80 px-3 py-1 text-xs font-medium text-[color:var(--brand-green-dark)]">
            <Sparkles className="size-3.5" />
            Iniciativa solidaria escolar
          </span>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl">
            Ropero de Corazones
            <span className="block text-[color:var(--brand-blue)] mt-1">
              I.E. Maltería
            </span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[color:var(--muted-foreground)]">
            Un catálogo abierto de prendas donadas por la comunidad escolar.
            Explora por categoría, encuentra lo que necesitas y acompáñanos en
            esta apuesta por el liderazgo, el emprendimiento y el desarrollo
            humano.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/categoria/mujeres">Ver el catálogo</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="#categorias">Conocer categorías</Link>
            </Button>
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 -z-10 mx-auto h-72 w-72 rounded-full bg-[color:var(--brand-green)]/15 blur-2xl" />
          <div className="mx-auto grid aspect-square max-w-sm grid-cols-2 grid-rows-2 gap-3">
            <CardTile className="bg-[color:var(--brand-green)] text-white">
              <Heart className="size-7 fill-current" />
              <span className="mt-2 text-sm">Solidaridad</span>
            </CardTile>
            <CardTile className="bg-[color:var(--brand-blue)] text-white">
              <span className="text-3xl font-semibold">+</span>
              <span className="mt-1 text-sm text-center px-2">
                Comunidad activa
              </span>
            </CardTile>
            <CardTile className="bg-white border border-[color:var(--border)]">
              <span className="text-2xl font-semibold text-[color:var(--brand-green-dark)]">
                3
              </span>
              <span className="mt-1 text-xs text-[color:var(--muted-foreground)] text-center px-2">
                Categorías principales
              </span>
            </CardTile>
            <CardTile className="bg-[color:var(--brand-cream)]">
              <span className="text-xs uppercase tracking-wider text-[color:var(--muted-foreground)]">
                Sin costo
              </span>
              <span className="mt-1 text-sm font-medium text-foreground text-center px-2">
                100% donado
              </span>
            </CardTile>
          </div>
        </div>
      </div>
    </section>
  );
}

function CardTile({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`rounded-[var(--radius)] shadow-sm flex flex-col items-center justify-center p-4 ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
