import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: "Ropero de Corazones - I.E. Maltería",
  description:
    "Catálogo del Ropero de Corazones de la Institución Educativa Maltería. Prendas para mujeres, hombres y niños organizadas para la comunidad escolar.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-background text-foreground">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
