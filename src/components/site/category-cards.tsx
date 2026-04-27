import Link from "next/link";
import { ArrowRight, Users, User, Baby } from "lucide-react";

const CATEGORIES: Array<{
  id: string;
  name: string;
  description: string;
  Icon: typeof Users;
  accent: string;
}> = [
  {
    id: "mujeres",
    name: "Mujeres",
    description: "Blusas, vestidos, faldas, blazers y más.",
    Icon: User,
    accent: "from-[color:var(--brand-green)]/15 to-[color:var(--brand-green)]/5",
  },
  {
    id: "hombres",
    name: "Hombres",
    description: "Camisas, pantalones, chaquetas, sombreros.",
    Icon: Users,
    accent: "from-[color:var(--brand-blue)]/15 to-[color:var(--brand-blue)]/5",
  },
  {
    id: "ninos",
    name: "Niños",
    description: "Prendas infantiles para todas las edades.",
    Icon: Baby,
    accent: "from-amber-100 to-amber-50",
  },
];

export function CategoryCards() {
  return (
    <section id="categorias" className="container-app py-16">
      <div className="flex items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[color:var(--brand-green-dark)]">
            Catálogo
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">
            Tres espacios para encontrar lo que buscas
          </h2>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {CATEGORIES.map(({ id, name, description, Icon, accent }) => (
          <Link
            key={id}
            href={`/categoria/${id}`}
            className={`group relative overflow-hidden rounded-[var(--radius)] border border-[color:var(--border)] bg-gradient-to-br ${accent} p-6 transition-shadow hover:shadow-md focus-ring`}
          >
            <div className="flex items-start justify-between">
              <div className="grid size-11 place-items-center rounded-full bg-white shadow-sm">
                <Icon className="size-5 text-foreground" />
              </div>
              <ArrowRight className="size-5 text-[color:var(--muted-foreground)] transition-transform group-hover:translate-x-1" />
            </div>
            <h3 className="mt-6 text-xl font-semibold tracking-tight">{name}</h3>
            <p className="mt-1 text-sm text-[color:var(--muted-foreground)]">
              {description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
