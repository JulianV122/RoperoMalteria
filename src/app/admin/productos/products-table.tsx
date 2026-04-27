"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useTransition, useEffect } from "react";
import {
  Edit,
  Eye,
  EyeOff,
  ImageOff,
  Loader2,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { publicImageUrl } from "@/lib/storage";
import type { ProductWithImages } from "@/lib/types";
import { deleteProduct, toggleVisibility } from "./actions";

type Props = {
  products: ProductWithImages[];
  initialQuery: string;
  initialCategory: string;
  initialVis: string;
};

export function ProductsTable({
  products,
  initialQuery,
  initialCategory,
  initialVis,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const [q, setQ] = useState(initialQuery);
  const [cat, setCat] = useState(initialCategory);
  const [vis, setVis] = useState(initialVis);

  const [pendingId, setPendingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  function pushParams(updates: Record<string, string>) {
    const params = new URLSearchParams(Array.from(searchParams.entries()));
    for (const [k, v] of Object.entries(updates)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    const qs = params.toString();
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  useEffect(() => {
    const t = setTimeout(() => {
      if (q !== initialQuery) pushParams({ q });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  async function onToggle(p: ProductWithImages) {
    setPendingId(p.id);
    try {
      await toggleVisibility(p.id, !p.visible);
      toast.success(
        !p.visible ? "Prenda ahora visible" : "Prenda ocultada",
      );
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error al cambiar visibilidad");
    } finally {
      setPendingId(null);
    }
  }

  async function onDelete() {
    if (!confirmId) return;
    setPendingId(confirmId);
    try {
      await deleteProduct(confirmId);
      toast.success("Prenda eliminada");
      setConfirmId(null);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error al eliminar");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[color:var(--muted-foreground)]" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre…"
            className="pl-9"
          />
        </div>
        <Select
          value={cat}
          onChange={(e) => {
            setCat(e.target.value);
            pushParams({ cat: e.target.value });
          }}
          aria-label="Filtrar por categoría"
        >
          <option value="">Todas las categorías</option>
          <option value="mujeres">Mujeres</option>
          <option value="hombres">Hombres</option>
          <option value="ninos">Niños</option>
        </Select>
        <Select
          value={vis}
          onChange={(e) => {
            setVis(e.target.value);
            pushParams({ vis: e.target.value });
          }}
          aria-label="Filtrar por visibilidad"
        >
          <option value="">Todas</option>
          <option value="visible">Visibles</option>
          <option value="oculto">Ocultas</option>
        </Select>
      </div>

      <div className="mt-4 overflow-hidden rounded-[var(--radius)] border border-[color:var(--border)] bg-surface">
        {products.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-[color:var(--muted-foreground)]">
            No hay prendas que coincidan con los filtros.
          </div>
        ) : (
          <ul className="divide-y divide-[color:var(--border)]">
            {products.map((p) => {
              const cover = p.images[0]?.storage_path;
              const isPending = pendingId === p.id;
              return (
                <li
                  key={p.id}
                  className="flex items-center gap-3 p-3 sm:p-4"
                >
                  <div className="relative size-14 sm:size-16 shrink-0 overflow-hidden rounded-md bg-muted">
                    {cover ? (
                      <Image
                        src={publicImageUrl(cover)}
                        alt={p.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-[color:var(--muted-foreground)]">
                        <ImageOff className="size-5" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                      <Badge variant="green">
                        {p.category?.name ?? p.category_id}
                      </Badge>
                      {p.subcategory && (
                        <Badge variant="blue">{p.subcategory.name}</Badge>
                      )}
                      {!p.visible && <Badge variant="muted">Oculta</Badge>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={p.visible ? "Ocultar" : "Mostrar"}
                      title={p.visible ? "Ocultar" : "Mostrar"}
                      disabled={isPending}
                      onClick={() => onToggle(p)}
                    >
                      {isPending ? (
                        <Loader2 className="animate-spin" />
                      ) : p.visible ? (
                        <Eye />
                      ) : (
                        <EyeOff />
                      )}
                    </Button>
                    <Button
                      asChild
                      variant="ghost"
                      size="icon"
                      aria-label="Editar"
                      title="Editar"
                    >
                      <Link href={`/admin/productos/${p.id}/editar`}>
                        <Edit />
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Eliminar"
                      title="Eliminar"
                      className="text-[color:var(--danger)] hover:bg-[color:var(--danger)]/10"
                      onClick={() => setConfirmId(p.id)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Dialog
        open={!!confirmId}
        onOpenChange={(open) => !open && setConfirmId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar prenda</DialogTitle>
            <DialogDescription>
              Esta acción no se puede deshacer. Las fotos también se eliminarán
              del almacenamiento.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfirmId(null)}
              disabled={pendingId === confirmId}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={onDelete}
              disabled={pendingId === confirmId}
            >
              {pendingId === confirmId && <Loader2 className="animate-spin" />}
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
