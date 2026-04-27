export type Role = "admin" | "editor";

export type Category = {
  id: string;
  name: string;
  sort_order: number;
};

export type Subcategory = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  sort_order: number;
  created_at: string;
};

export type Product = {
  id: string;
  name: string;
  description: string | null;
  category_id: string;
  subcategory_id: string | null;
  visible: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductImage = {
  id: string;
  product_id: string;
  storage_path: string;
  sort_order: number;
  created_at: string;
};

export type ProductWithImages = Product & {
  images: ProductImage[];
  subcategory: Pick<Subcategory, "id" | "name" | "slug"> | null;
  category: Pick<Category, "id" | "name"> | null;
};

export type Profile = {
  id: string;
  email: string;
  role: Role;
  created_at: string;
};
