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
      className="flex flex-wrap gap-1 rounded-[var(--radius)] border border-[color:var(--border)] bg-muted p-1"
    >
      {TABS.map((tab) => {
        const isActive = tab.id === active;
        return (
          <Link
            key={tab.id}
            href={`/categoria/${tab.id}`}
            className={cn(
              "flex-1 min-w-[110px] rounded-[calc(var(--radius)-4px)] px-4 py-2 text-center text-sm font-medium transition-colors focus-ring",
              isActive
                ? "bg-surface text-foreground shadow-sm"
                : "text-[color:var(--muted-foreground)] hover:text-foreground",
            )}
          >
            {tab.name}
          </Link>
        );
      })}
    </nav>
  );
}
