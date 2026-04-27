"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Edit2, Loader2, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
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
import type { Category, Subcategory } from "@/lib/types";
import {
  createSubcategory,
  deleteSubcategory,
  updateSubcategory,
} from "./actions";

type Props = {
  categories: Category[];
  subcategories: Subcategory[];
  productCounts: Record<string, number>;
};

export function SubcategoryManager({
  categories,
  subcategories,
  productCounts,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState(categories[0]?.id ?? "");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  const [deletingId, setDeletingId] = useState<string | null>(null);

  function reload() {
    router.refresh();
  }

  function add() {
    if (!newName.trim()) {
      toast.error("Escribe un nombre");
      return;
    }
    startTransition(async () => {
      try {
        await createSubcategory({
          category_id: newCategory,
          name: newName,
        });
        setNewName("");
        toast.success("Subcategoría agregada");
        reload();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Error al agregar");
      }
    });
  }

  function saveEdit() {
    if (!editingId) return;
    startTransition(async () => {
      try {
        await updateSubcategory(editingId, editingName);
        toast.success("Subcategoría actualizada");
        setEditingId(null);
        reload();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Error al actualizar");
      }
    });
  }

  function confirmDelete() {
    if (!deletingId) return;
    startTransition(async () => {
      try {
        await deleteSubcategory(deletingId);
        toast.success("Subcategoría eliminada");
        setDeletingId(null);
        reload();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Error al eliminar");
      }
    });
  }

  const grouped = categories.map((cat) => ({
    cat,
    items: subcategories
      .filter((s) => s.category_id === cat.id)
      .sort((a, b) => a.name.localeCompare(b.name, "es")),
  }));

  const deletingItem = subcategories.find((s) => s.id === deletingId);
  const deletingCount = deletingItem
    ? productCounts[deletingItem.id] ?? 0
    : 0;

  return (
    <>
      <div className="rounded-[var(--radius)] border border-[color:var(--border)] bg-surface p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_220px_auto] sm:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="new-name">Nueva subcategoría</Label>
            <Input
              id="new-name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ej. Pijamas"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-cat">Categoría</Label>
            <Select
              id="new-cat"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <Button type="button" onClick={add} disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            <Plus /> Agregar
          </Button>
        </div>
      </div>

      <div className="mt-6 space-y-6">
        {grouped.map(({ cat, items }) => (
          <section key={cat.id}>
            <div className="flex items-center gap-2 mb-3">
              <h2 className="text-sm font-semibold">{cat.name}</h2>
              <Badge variant="muted">{items.length}</Badge>
            </div>
            {items.length === 0 ? (
              <p className="text-sm text-[color:var(--muted-foreground)]">
                Sin subcategorías.
              </p>
            ) : (
              <ul className="rounded-[var(--radius)] border border-[color:var(--border)] bg-surface divide-y divide-[color:var(--border)]">
                {items.map((sub) => {
                  const isEditing = editingId === sub.id;
                  const count = productCounts[sub.id] ?? 0;
                  return (
                    <li
                      key={sub.id}
                      className="flex items-center gap-2 p-3"
                    >
                      {isEditing ? (
                        <Input
                          autoFocus
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="h-9"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveEdit();
                            if (e.key === "Escape") setEditingId(null);
                          }}
                        />
                      ) : (
                        <>
                          <span className="text-sm font-medium flex-1">
                            {sub.name}
                          </span>
                          <Badge variant="muted">
                            {count} {count === 1 ? "prenda" : "prendas"}
                          </Badge>
                        </>
                      )}
                      <div className="flex items-center gap-1">
                        {isEditing ? (
                          <>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              onClick={saveEdit}
                              disabled={pending}
                              aria-label="Guardar"
                            >
                              {pending ? (
                                <Loader2 className="animate-spin" />
                              ) : (
                                <Check />
                              )}
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              onClick={() => setEditingId(null)}
                              aria-label="Cancelar"
                            >
                              <X />
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              onClick={() => {
                                setEditingId(sub.id);
                                setEditingName(sub.name);
                              }}
                              aria-label="Editar"
                            >
                              <Edit2 />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="text-[color:var(--danger)] hover:bg-[color:var(--danger)]/10"
                              onClick={() => setDeletingId(sub.id)}
                              aria-label="Eliminar"
                            >
                              <Trash2 />
                            </Button>
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ))}
      </div>

      <Dialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar subcategoría</DialogTitle>
            <DialogDescription>
              {deletingCount > 0
                ? `Hay ${deletingCount} ${deletingCount === 1 ? "prenda asociada" : "prendas asociadas"}. Quedarán sin subcategoría pero no se borrarán.`
                : "Esta subcategoría no tiene prendas asociadas."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeletingId(null)}
              disabled={pending}
            >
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
