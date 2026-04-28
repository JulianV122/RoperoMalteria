import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Baby, Shirt, Users } from "lucide-react";
import { CATEGORY_NAV } from "@/lib/catalog";

const ICONS = {
  mujeres: Shirt,
  hombres: Users,
  ninos: Baby,
};

export function CategoryCards() {
  return (
    <section id="categorias" className="border-b border-[color:var(--border)] bg-white">
      <div className="container-app py-14">
        <div className="mb-9 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[color:var(--brand-gold)]">
              Selecciones
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
              Explora el ropero por estilo y etapa
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[color:var(--muted-foreground)]">
            Una vitrina escolar clara y visual para encontrar prendas por
            categoría, talla o tipo de uso.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {CATEGORY_NAV.map(({ id, label, href, description, image }) => {
            const Icon = ICONS[id];
            return (
              <Link
                key={id}
                href={href}
                className="group relative min-h-[390px] overflow-hidden rounded-[var(--radius)] bg-black text-white shadow-sm focus-ring"
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/20 to-transparent" />
                <div className="absolute left-5 top-5 grid size-11 place-items-center rounded-full bg-white text-foreground">
                  <Icon className="size-5" />
                </div>
                <div className="absolute inset-x-5 bottom-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/75">
                    Categoría
                  </p>
                  <div className="mt-2 flex items-end justify-between gap-5">
                    <div>
                      <h3 className="text-3xl font-semibold tracking-tight">
                        {label}
                      </h3>
                      <p className="mt-2 max-w-sm text-sm leading-6 text-white/78">
                        {description}
                      </p>
                    </div>
                    <span className="grid size-11 shrink-0 place-items-center rounded-full border border-white/50 transition group-hover:bg-white group-hover:text-black">
                      <ArrowRight className="size-5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
