import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart, LayoutDashboard, Package, Tag, Users } from "lucide-react";
import { getSessionProfile } from "@/lib/auth";
import { SignOutButton } from "./sign-out-button";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getSessionProfile();
  if (!profile) redirect("/login");

  const isAdmin = profile.role === "admin";

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="md:w-64 md:border-r md:border-[color:var(--border)] bg-surface md:min-h-screen">
        <div className="flex items-center justify-between gap-3 border-b border-[color:var(--border)] p-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold focus-ring rounded-md"
          >
            <div className="grid size-8 place-items-center rounded-full bg-[color:var(--brand-green)] text-white shadow-sm">
              <Heart className="size-4 fill-current" />
            </div>
            <span>Ropero</span>
          </Link>
          <span className="text-[10px] uppercase tracking-wider rounded-full bg-muted px-2 py-0.5 text-[color:var(--muted-foreground)]">
            {profile.role === "admin" ? "Admin" : "Editor"}
          </span>
        </div>

        <nav className="flex md:flex-col gap-1 p-2 overflow-x-auto">
          <NavLink href="/admin" icon={LayoutDashboard} label="Inicio" />
          <NavLink href="/admin/productos" icon={Package} label="Productos" />
          <NavLink
            href="/admin/subcategorias"
            icon={Tag}
            label="Subcategorías"
          />
          {isAdmin && (
            <NavLink href="/admin/usuarios" icon={Users} label="Usuarios" />
          )}
        </nav>

        <div className="border-t border-[color:var(--border)] p-3 md:mt-auto">
          <p className="text-xs text-[color:var(--muted-foreground)] mb-2 truncate">
            {profile.email}
          </p>
          <SignOutButton />
        </div>
      </aside>

      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}

function NavLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: typeof Package;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-foreground/80 hover:bg-muted hover:text-foreground focus-ring whitespace-nowrap"
    >
      <Icon className="size-4" />
      {label}
    </Link>
  );
}
