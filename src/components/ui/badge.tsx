import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "green" | "blue" | "muted" | "danger";

const variantClass: Record<Variant, string> = {
  default: "bg-foreground text-background",
  green: "bg-[color:var(--brand-green)]/10 text-[color:var(--brand-green-dark)]",
  blue: "bg-[color:var(--brand-blue)]/10 text-[color:var(--brand-blue-dark)]",
  muted: "bg-muted text-[color:var(--muted-foreground)]",
  danger: "bg-[color:var(--danger)]/10 text-[color:var(--danger)]",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variantClass[variant],
        className,
      )}
      {...props}
    />
  );
}
