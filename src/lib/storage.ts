/**
 * Construye la URL pública de un objeto en el bucket "products".
 * Más rápido que pedirla al cliente porque el bucket es público.
 */
export function publicImageUrl(storagePath: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return storagePath;
  return `${base}/storage/v1/object/public/products/${storagePath}`;
}
