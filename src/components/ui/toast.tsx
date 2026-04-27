"use client";

import * as React from "react";
import { CheckCircle2, AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastKind = "success" | "error" | "info";
type ToastItem = { id: number; kind: ToastKind; message: string };

type Listener = (items: ToastItem[]) => void;

const listeners = new Set<Listener>();
let toasts: ToastItem[] = [];
let counter = 1;

function emit() {
  for (const l of listeners) l([...toasts]);
}

export const toast = {
  success(message: string) {
    push("success", message);
  },
  error(message: string) {
    push("error", message);
  },
  info(message: string) {
    push("info", message);
  },
};

function push(kind: ToastKind, message: string) {
  const id = counter++;
  toasts = [...toasts, { id, kind, message }];
  emit();
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }, 4000);
}

export function Toaster() {
  const [items, setItems] = React.useState<ToastItem[]>([]);
  React.useEffect(() => {
    listeners.add(setItems);
    return () => {
      listeners.delete(setItems);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      {items.map((t) => (
        <div
          key={t.id}
          role="status"
          className={cn(
            "pointer-events-auto flex items-start gap-3 rounded-[var(--radius)] border bg-surface px-4 py-3 shadow-lg w-80",
            t.kind === "success" && "border-[color:var(--brand-green)]/30",
            t.kind === "error" && "border-[color:var(--danger)]/40",
            t.kind === "info" && "border-[color:var(--border)]",
          )}
        >
          <div className="mt-0.5">
            {t.kind === "success" && (
              <CheckCircle2 className="size-5 text-[color:var(--brand-green)]" />
            )}
            {t.kind === "error" && (
              <AlertTriangle className="size-5 text-[color:var(--danger)]" />
            )}
            {t.kind === "info" && (
              <CheckCircle2 className="size-5 text-[color:var(--brand-blue)]" />
            )}
          </div>
          <p className="text-sm flex-1">{t.message}</p>
          <button
            aria-label="Cerrar notificación"
            onClick={() => {
              toasts = toasts.filter((x) => x.id !== t.id);
              emit();
            }}
            className="opacity-60 hover:opacity-100 focus-ring rounded"
          >
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
