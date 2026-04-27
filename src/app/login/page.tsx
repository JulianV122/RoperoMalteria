import { Suspense } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { LoginForm } from "./login-form";

export const metadata = { title: "Acceso staff — Ropero de Corazones" };

export default function LoginPage() {
  return (
    <main className="flex-1 grid place-items-center bg-gradient-to-br from-[color:var(--brand-cream)] via-surface to-white px-4 py-16">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 mb-6 focus-ring rounded-md"
        >
          <div className="grid size-10 place-items-center rounded-full bg-[color:var(--brand-green)] text-white shadow-sm">
            <Heart className="size-4 fill-current" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold">Ropero de Corazones</p>
            <p className="text-[11px] text-[color:var(--muted-foreground)]">
              Acceso staff
            </p>
          </div>
        </Link>
        <div className="rounded-[var(--radius)] border border-[color:var(--border)] bg-surface p-6 shadow-sm">
          <h1 className="text-xl font-semibold tracking-tight">Iniciar sesión</h1>
          <p className="mt-1 text-sm text-[color:var(--muted-foreground)]">
            Solo para personal autorizado de la I.E. Maltería.
          </p>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
        <Link
          href="/"
          className="mt-6 block text-center text-xs text-[color:var(--muted-foreground)] hover:text-foreground focus-ring rounded"
        >
          ← Volver al catálogo
        </Link>
      </div>
    </main>
  );
}
