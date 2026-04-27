"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2, ShieldCheck, UserCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import type { Profile } from "@/lib/types";
import { changeRole, createEditor, deleteUser } from "./actions";

export function UserManager({ users, myId }: { users: Profile[]; myId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"admin" | "editor">("editor");

  const [deletingId, setDeletingId] = useState<string | null>(null);

  function reset() {
    setEmail("");
    setPassword("");
    setRole("editor");
  }

  function add() {
    if (!email.trim() || password.length < 8) {
      toast.error("Email válido y contraseña de 8+ caracteres");
      return;
    }
    startTransition(async () => {
      try {
        await createEditor({ email, password, role });
        toast.success(`Usuario ${email} creado`);
        setOpen(false);
        reset();
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Error al crear usuario");
      }
    });
  }

  function onChangeRole(id: string, next: "admin" | "editor") {
    startTransition(async () => {
      try {
        await changeRole(id, next);
        toast.success("Rol actualizado");
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Error");
      }
    });
  }

  function confirmDelete() {
    if (!deletingId) return;
    startTransition(async () => {
      try {
        await deleteUser(deletingId);
        toast.success("Usuario eliminado");
        setDeletingId(null);
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Error al eliminar");
      }
    });
  }

  return (
    <>
      <div className="flex justify-end mb-4">
        <Button onClick={() => setOpen(true)}>
          <Plus /> Nuevo usuario
        </Button>
      </div>

      <ul className="rounded-[var(--radius)] border border-[color:var(--border)] bg-surface divide-y divide-[color:var(--border)]">
        {users.length === 0 && (
          <li className="px-4 py-8 text-center text-sm text-[color:var(--muted-foreground)]">
            Aún no hay usuarios.
          </li>
        )}
        {users.map((u) => {
          const isMe = u.id === myId;
          return (
            <li
              key={u.id}
              className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:gap-3"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="grid size-9 place-items-center rounded-full bg-muted">
                  {u.role === "admin" ? (
                    <ShieldCheck className="size-4 text-[color:var(--brand-green)]" />
                  ) : (
                    <UserCog className="size-4 text-[color:var(--muted-foreground)]" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">
                    {u.email} {isMe && <span className="text-[color:var(--muted-foreground)] font-normal">(tú)</span>}
                  </p>
                  <p className="text-xs text-[color:var(--muted-foreground)]">
                    Creado {new Date(u.created_at).toLocaleDateString("es-CO")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Select
                  value={u.role}
                  disabled={pending || isMe}
                  onChange={(e) =>
                    onChangeRole(u.id, e.target.value as "admin" | "editor")
                  }
                  className="w-32"
                  aria-label="Cambiar rol"
                >
                  <option value="editor">Editor</option>
                  <option value="admin">Admin</option>
                </Select>
                {!isMe ? (
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="text-[color:var(--danger)] hover:bg-[color:var(--danger)]/10"
                    onClick={() => setDeletingId(u.id)}
                    aria-label="Eliminar"
                    disabled={pending}
                  >
                    <Trash2 />
                  </Button>
                ) : (
                  <Badge variant="muted">Tú</Badge>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nuevo usuario</DialogTitle>
            <DialogDescription>
              El usuario podrá iniciar sesión inmediatamente con la contraseña que le entregues.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="u-email">Email</Label>
              <Input
                id="u-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="off"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="u-password">Contraseña inicial</Label>
              <Input
                id="u-password"
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="mínimo 8 caracteres"
                autoComplete="off"
              />
              <p className="text-xs text-[color:var(--muted-foreground)]">
                Compártela por canal seguro y pídele al usuario que la cambie.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="u-role">Rol</Label>
              <Select
                id="u-role"
                value={role}
                onChange={(e) => setRole(e.target.value as "admin" | "editor")}
              >
                <option value="editor">Editor — gestiona prendas y subcategorías</option>
                <option value="admin">Admin — además gestiona usuarios</option>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={pending}>
              Cancelar
            </Button>
            <Button onClick={add} disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              Crear usuario
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deletingId} onOpenChange={(o) => !o && setDeletingId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar usuario</DialogTitle>
            <DialogDescription>
              Esta acción es irreversible. El usuario perderá acceso de inmediato.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingId(null)} disabled={pending}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={confirmDelete} disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
