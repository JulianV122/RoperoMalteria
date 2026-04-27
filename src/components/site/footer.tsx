import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[color:var(--border)] bg-surface">
      <div className="container-app flex flex-col gap-6 py-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-md">
          <p className="text-sm font-semibold text-foreground">
            Ropero de Corazones
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[color:var(--muted-foreground)]">
            Iniciativa solidaria de la <strong>Institución Educativa Maltería</strong>.
            Un espacio donde la comunidad escolar puede acceder a prendas en buen
            estado donadas por estudiantes, familias y docentes.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <p className="font-semibold text-foreground">Categorías</p>
          <Link
            href="/categoria/mujeres"
            className="text-[color:var(--muted-foreground)] hover:text-foreground"
          >
            Mujeres
          </Link>
          <Link
            href="/categoria/hombres"
            className="text-[color:var(--muted-foreground)] hover:text-foreground"
          >
            Hombres
          </Link>
          <Link
            href="/categoria/ninos"
            className="text-[color:var(--muted-foreground)] hover:text-foreground"
          >
            Niños
          </Link>
        </div>
      </div>
      <div className="border-t border-[color:var(--border)]">
        <div className="container-app flex flex-col gap-2 py-4 text-xs text-[color:var(--muted-foreground)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} I.E. Maltería —{" "}
            <span className="italic">Liderazgo en emprendimiento y desarrollo humano.</span>
          </p>
          <Link
            href="/login"
            className="self-end text-[color:var(--muted-foreground)] hover:text-foreground hover:underline focus-ring rounded"
          >
            Acceso staff
          </Link>
        </div>
      </div>
    </footer>
  );
}
