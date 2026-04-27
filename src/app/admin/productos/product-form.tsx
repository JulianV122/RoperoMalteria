"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { GripVertical, Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { publicImageUrl } from "@/lib/storage";
import type { Category, Subcategory } from "@/lib/types";
import {
  createProduct,
  updateProduct,
  type ProductFormInput,
} from "./actions";

type ExistingImage = { id: string; storage_path: string };

type Props = {
  categories: Category[];
  subcategories: Subcategory[];
  initial?: {
    id: string;
    name: string;
    description: string | null;
    category_id: string;
    subcategory_id: string | null;
    visible: boolean;
    images: ExistingImage[];
  };
};

type ImgItem = {
  storage_path: string;
  /** true si la subimos en esta sesión y aún no se ha guardado */
  pending: boolean;
};

const MAX_FILE_MB = 5;

function fileExt(name: string) {
  const i = name.lastIndexOf(".");
  return i >= 0 ? name.slice(i + 1).toLowerCase() : "jpg";
}

export function ProductForm({ categories, subcategories, initial }: Props) {
  const isEdit = !!initial;
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [categoryId, setCategoryId] = useState(
    initial?.category_id ?? categories[0]?.id ?? "",
  );
  const [subcategoryId, setSubcategoryId] = useState<string>(
    initial?.subcategory_id ?? "",
  );
  const [visible, setVisible] = useState(initial?.visible ?? true);

  const [images, setImages] = useState<ImgItem[]>(
    (initial?.images ?? []).map((i) => ({
      storage_path: i.storage_path,
      pending: false,
    })),
  );
  // imágenes que el usuario quitó del listado original; las eliminamos del bucket al guardar
  const [removedPaths, setRemovedPaths] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [pending, startTransition] = useTransition();

  const filteredSubs = subcategories.filter((s) => s.category_id === categoryId);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const supabase = createSupabaseBrowserClient();
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (file.size > MAX_FILE_MB * 1024 * 1024) {
          toast.error(`"${file.name}" supera ${MAX_FILE_MB}MB`);
          continue;
        }
        const ext = fileExt(file.name);
        const path = `images/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage
          .from("products")
          .upload(path, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type || undefined,
          });
        if (error) {
          toast.error(`Error subiendo ${file.name}: ${error.message}`);
          continue;
        }
        setImages((prev) => [...prev, { storage_path: path, pending: true }]);
      }
    } finally {
      setUploading(false);
    }
  }

  async function removeImage(idx: number) {
    const item = images[idx];
    setImages((prev) => prev.filter((_, i) => i !== idx));
    if (item.pending) {
      // si aún no se guardó, la borramos del bucket inmediatamente
      const supabase = createSupabaseBrowserClient();
      await supabase.storage.from("products").remove([item.storage_path]);
    } else {
      setRemovedPaths((prev) => [...prev, item.storage_path]);
    }
  }

  function move(idx: number, dir: -1 | 1) {
    setImages((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("El nombre es obligatorio");
      return;
    }
    if (!categoryId) {
      toast.error("Selecciona una categoría");
      return;
    }
    const payload: ProductFormInput = {
      name,
      description: description || undefined,
      category_id: categoryId,
      subcategory_id: subcategoryId || null,
      visible,
      images: images.map((img, i) => ({
        storage_path: img.storage_path,
        sort_order: i,
      })),
    };

    startTransition(async () => {
      try {
        if (isEdit && initial) {
          await updateProduct(initial.id, payload, removedPaths);
        } else {
          await createProduct(payload);
        }
        toast.success(isEdit ? "Prenda actualizada" : "Prenda creada");
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Error al guardar";
        // NEXT_REDIRECT throws on success; ignore that one
        if (msg.includes("NEXT_REDIRECT")) return;
        toast.error(msg);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="name">Nombre *</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Camiseta polo verde"
            required
            maxLength={120}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="visible">Visibilidad</Label>
          <div className="flex items-center gap-2 h-10">
            <input
              id="visible"
              type="checkbox"
              checked={visible}
              onChange={(e) => setVisible(e.target.checked)}
              className="size-4 accent-[color:var(--brand-green)]"
            />
            <span className="text-sm">
              {visible
                ? "Visible para visitantes"
                : "Oculto (solo se ve en el panel)"}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="category">Categoría *</Label>
          <Select
            id="category"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setSubcategoryId("");
            }}
            required
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="subcategory">Subcategoría</Label>
          <Select
            id="subcategory"
            value={subcategoryId}
            onChange={(e) => setSubcategoryId(e.target.value)}
          >
            <option value="">Sin subcategoría</option>
            {filteredSubs.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Descripción</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Detalles adicionales (opcional)"
          rows={4}
          maxLength={1000}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Fotos</Label>
          <span className="text-xs text-[color:var(--muted-foreground)]">
            La primera foto es la portada. Máx. {MAX_FILE_MB}MB por archivo.
          </span>
        </div>

        <label
          htmlFor="file-input"
          className="flex flex-col items-center justify-center rounded-[var(--radius)] border-2 border-dashed border-[color:var(--border)] bg-muted/40 px-4 py-8 text-center cursor-pointer hover:bg-muted transition-colors"
        >
          {uploading ? (
            <Loader2 className="size-6 animate-spin text-[color:var(--muted-foreground)]" />
          ) : (
            <Upload className="size-6 text-[color:var(--muted-foreground)]" />
          )}
          <p className="mt-2 text-sm font-medium">
            Arrastra imágenes o haz clic para subir
          </p>
          <p className="text-xs text-[color:var(--muted-foreground)]">
            Puedes seleccionar varias a la vez
          </p>
          <input
            id="file-input"
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </label>

        {images.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {images.map((img, idx) => (
              <li
                key={img.storage_path}
                className="relative group overflow-hidden rounded-[var(--radius)] border border-[color:var(--border)] bg-surface"
              >
                <div className="relative aspect-square w-full bg-muted">
                  <Image
                    src={publicImageUrl(img.storage_path)}
                    alt=""
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute left-2 top-2 rounded-full bg-[color:var(--brand-green)] px-2 py-0.5 text-[10px] font-semibold text-white">
                      Portada
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between p-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => move(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Mover atrás"
                      className="rounded p-1 hover:bg-muted disabled:opacity-30"
                    >
                      <GripVertical className="size-3.5 rotate-90" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(idx, 1)}
                      disabled={idx === images.length - 1}
                      aria-label="Mover adelante"
                      className="rounded p-1 hover:bg-muted disabled:opacity-30"
                    >
                      <GripVertical className="size-3.5 -rotate-90" />
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label="Eliminar foto"
                    onClick={() => removeImage(idx)}
                    className="rounded p-1 text-[color:var(--danger)] hover:bg-[color:var(--danger)]/10"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-[color:var(--border)]">
        <Button
          type="button"
          variant="outline"
          onClick={() => history.back()}
          disabled={pending}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={pending || uploading}>
          {pending && <Loader2 className="animate-spin" />}
          {isEdit ? "Guardar cambios" : "Crear prenda"}
        </Button>
      </div>
    </form>
  );
}
