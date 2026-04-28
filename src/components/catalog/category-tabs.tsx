import Link from "next/link";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "mujeres", name: "Mujeres" },
  { id: "hombres", name: "Hombres" },
  { id: "ninos", name: "Niños" },
];

export function CategoryTabs({ active }: { active: string }) {
  return (
    <nav
      aria-label="Categorías principales"
      className="flex flex-wrap gap-1 border border-[color:var(--border)] bg-white p-1 shadow-sm"
    >
      {TABS.map((tab) => {
        const isActive = tab.id === active;
        return (
          <Link
            key={tab.id}
            href={`/categoria/${tab.id}`}
            className={cn(
              "min-w-[120px] flex-1 rounded-[calc(var(--radius)-2px)] px-4 py-2.5 text-center text-sm font-semibold uppercase tracking-wide transition-colors focus-ring",
              isActive
                ? "bg-foreground text-background shadow-sm"
                : "text-[color:var(--muted-foreground)] hover:bg-muted hover:text-foreground",
            )}
          >
            {tab.name}
          </Link>
        );
      })}
    </nav>
  );
}
