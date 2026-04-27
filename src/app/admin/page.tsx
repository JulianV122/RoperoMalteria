import Link from "next/link";
import { Plus, Package, Eye, EyeOff, Tag } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const supabase = await createSupabaseServerClient();

  const [{ count: total }, { count: visibles }, { count: ocultos }, { count: subs }] =
    await Promise.all([
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("visible", true),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("visible", false),
      supabase.from("subcategories").select("id", { count: "exact", head: true }),
    ]);

  return (
    <div className="container-app py-8 max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Inicio</h1>
          <p className="text-sm text-[color:var(--muted-foreground)]">
            Resumen general del Ropero de Corazones.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/productos/nuevo">
            <Plus /> Nueva prenda
          </Link>
        </Button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Prendas totales" value={total ?? 0} icon={Package} />
        <Stat label="Visibles" value={visibles ?? 0} icon={Eye} />
        <Stat label="Ocultas" value={ocultos ?? 0} icon={EyeOff} />
        <Stat label="Subcategorías" value={subs ?? 0} icon={Tag} />
      </div>

      <div className="mt-10">
        <h2 className="text-base font-semibold">Acciones rápidas</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <QuickLink
            href="/admin/productos"
            title="Gestionar productos"
            description="Buscar, editar, eliminar o cambiar visibilidad."
          />
          <QuickLink
            href="/admin/subcategorias"
            title="Subcategorías"
            description="Agregar, renombrar o eliminar tipos de prenda."
          />
          <QuickLink
            href="/admin/productos/nuevo"
            title="Agregar prenda"
            description="Subir fotos y publicar una nueva donación."
          />
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof Package;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
        <CardTitle className="text-sm text-[color:var(--muted-foreground)] font-medium">
          {label}
        </CardTitle>
        <Icon className="size-4 text-[color:var(--muted-foreground)]" />
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <p className="text-3xl font-semibold tracking-tight">{value}</p>
      </CardContent>
    </Card>
  );
}

function QuickLink({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="block rounded-[var(--radius)] border border-[color:var(--border)] bg-surface p-4 hover:shadow-sm focus-ring"
    >
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-xs text-[color:var(--muted-foreground)]">
        {description}
      </p>
    </Link>
  );
}
