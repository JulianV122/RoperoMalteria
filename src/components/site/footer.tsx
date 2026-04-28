import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[color:var(--border)] bg-white">
      <div className="container-app grid gap-10 py-12 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
        <div className="max-w-xl">
          <div className="flex items-center gap-3">
            <Image
              src="/logoMalteria.png"
              alt="Logo Institución Educativa Maltería"
              width={48}
              height={48}
              className="size-12 rounded-full border border-black/10 object-cover"
            />
            <div>
              <p className="font-semibold text-foreground">
                Ropero de Corazones
              </p>
              <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted-foreground)]">
                I.E. Maltería
              </p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-7 text-[color:var(--muted-foreground)]">
            Vitrina escolar de la Institución Educativa Maltería. Un espacio
            donde la comunidad puede encontrar prendas en buen estado,
            organizadas por categoría y listas para revisar.
          </p>
        </div>

        <FooterColumn
          title="Catálogo"
          links={[
            ["Mujeres", "/categoria/mujeres"],
            ["Hombres", "/categoria/hombres"],
            ["Niños", "/categoria/ninos"],
          ]}
        />
        <FooterColumn
          title="Acceso"
          links={[
            ["Catálogo", "/#categorias"],
            ["Staff", "/login"],
            ["Inicio", "/"],
          ]}
        />
      </div>
      <div className="border-t border-[color:var(--border)]">
        <div className="container-app flex flex-col gap-2 py-4 text-xs text-[color:var(--muted-foreground)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} I.E. Maltería. Liderazgo en
            emprendimiento y desarrollo humano.
          </p>
          <p className="uppercase tracking-[0.18em]">
            Ropero escolar
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: Array<[string, string]>;
}) {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="font-semibold uppercase tracking-[0.18em] text-foreground">
        {title}
      </p>
      {links.map(([label, href]) => (
        <Link
          key={href}
          href={href}
          className="text-[color:var(--muted-foreground)] transition hover:text-foreground"
        >
          {label}
        </Link>
      ))}
    </div>
  );
}
