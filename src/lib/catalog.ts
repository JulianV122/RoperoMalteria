export const CATEGORY_NAV = [
  {
    id: "mujeres",
    label: "Mujer",
    plural: "Mujeres",
    href: "/categoria/mujeres",
    image: "/ropero-mujeres.png",
    description: "Blusas, vestidos, faldas, chaquetas y prendas casuales.",
    featured: [
      ["Camisas", "camisas"],
      ["Chaquetas", "chaquetas"],
      ["Pantalones", "pantalones"],
      ["Vestidos", "vestidos"],
      ["Blusas", "blusas"],
      ["Zapatos", "zapatos"],
      ["Camisetas", "camisetas"],
      ["Ver todo", ""],
    ],
  },
  {
    id: "hombres",
    label: "Hombre",
    plural: "Hombres",
    href: "/categoria/hombres",
    image: "/ropero-hombres.png",
    description: "Camisas, camisetas, pantalones, buzos, zapatos y abrigos.",
    featured: [
      ["Camisas", "camisas"],
      ["Camisetas", "camisetas"],
      ["Pantalones", "pantalones"],
      ["Chaquetas", "chaquetas"],
      ["Zapatos", "zapatos"],
      ["Buzos", "sueteres"],
      ["Gorras", "gorras"],
      ["Ver todo", ""],
    ],
  },
  {
    id: "ninos",
    label: "Niños",
    plural: "Niños",
    href: "/categoria/ninos",
    image: "/ropero-ninos.png",
    description: "Uniformes, prendas cómodas, zapatos y accesorios escolares.",
    featured: [
      ["Camisetas", "camisetas"],
      ["Camisas", "camisas"],
      ["Pantalones", "pantalones"],
      ["Suéteres", "sueteres"],
      ["Chaquetas", "chaquetas"],
      ["Zapatos", "zapatos"],
      ["Gorros", "gorros"],
      ["Ver todo", ""],
    ],
  },
] as const;

export function categorySubcategoryHref(categoryHref: string, slug: string) {
  return slug ? `${categoryHref}?sub=${slug}` : categoryHref;
}
