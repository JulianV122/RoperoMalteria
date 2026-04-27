# Ropero de Corazones — I.E. Maltería

Catálogo web de prendas donadas para la comunidad escolar.
Visitantes navegan el catálogo sin login. Personal autorizado (editores y admins) gestiona productos, subcategorías y usuarios desde un panel privado.

**Stack:** Next.js 16 + Tailwind v4 + Supabase (Postgres, Auth, Storage). Despliegue en Vercel.

---

## 1. Crear el proyecto en Supabase

1. Entra a <https://supabase.com> e inicia sesión.
2. **New project** → nombre: `ropero-corazones` (o como prefieras), elige región cercana, define una contraseña fuerte para Postgres.
3. Espera a que termine de aprovisionar (~1 min).

### Cargar el esquema

1. En el panel del proyecto: **SQL Editor** → **New query**.
2. Copia el contenido de [`supabase/schema.sql`](./supabase/schema.sql) y pégalo.
3. Click en **Run**. Debe mostrar `Success`.

Esto crea las tablas, la seguridad por filas (RLS), las 3 categorías y las 19 subcategorías iniciales en cada categoría, además del bucket público `products` para las fotos.

### Crear el primer admin

1. **Authentication → Users → Add user → Create new user**.
2. Email + contraseña. **Marca** "Auto Confirm User".
3. **SQL Editor**, ejecuta (cambiando el email por el real):
   ```sql
   update public.profiles set role = 'admin'
   where email = 'tu-email@ejemplo.com';
   ```

A partir de aquí ese usuario podrá entrar a `/login` y crear más editores/admins desde el panel.

### Obtener las claves

**Project Settings → API**. Copia:

- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon` `public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role` `secret` key → `SUPABASE_SERVICE_ROLE_KEY`

⚠️ El `service_role` es secreto y **nunca** debe ir al cliente. Solo se usa en server actions que crean/eliminan usuarios.

---

## 2. Ejecutar localmente

```bash
cp .env.local.example .env.local
# Edita .env.local con tus claves reales de Supabase
npm install
npm run dev
```

Abre <http://localhost:3000>.

---

## 3. Desplegar a Vercel (gratis, con URL pública)

1. Sube el código a GitHub:
   ```bash
   git add .
   git commit -m "Inicio del Ropero de Corazones"
   git remote add origin https://github.com/<tu-usuario>/<tu-repo>.git
   git push -u origin main
   ```
2. <https://vercel.com> → **Add New → Project** → importa el repo.
3. En la pantalla de configuración, expande **Environment Variables** y añade las tres:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. **Deploy**. En 1-2 min Vercel te dará la URL pública (algo como `ropero-corazones.vercel.app`).

Cualquier `git push` posterior re-despliega automáticamente.

### Conectar tu dominio o subdominio (opcional)

En Vercel → Project → **Settings → Domains** puedes agregar uno propio.

---

## 4. Estructura del proyecto

```
src/
├── app/
│   ├── page.tsx                       # Inicio
│   ├── categoria/[id]/page.tsx        # Catálogo (búsqueda + filtros)
│   ├── producto/[id]/page.tsx         # Detalle + galería
│   ├── login/                         # Login (acceso staff)
│   └── admin/                         # Panel privado
│       ├── layout.tsx                 # Sidebar + protección
│       ├── page.tsx                   # Dashboard
│       ├── productos/                 # CRUD prendas + multi-foto
│       ├── subcategorias/             # CRUD subcategorías
│       └── usuarios/                  # Solo admin: gestión de cuentas
├── components/
│   ├── ui/                            # Primitivas: button, input, dialog…
│   ├── site/                          # header, footer, hero, category-cards
│   └── catalog/                       # product-card, gallery, controls
├── lib/
│   ├── supabase/                      # client, server, middleware, admin
│   ├── auth.ts                        # helpers de sesión y roles
│   ├── storage.ts                     # URLs públicas de fotos
│   ├── types.ts                       # TypeScript
│   └── utils.ts                       # cn()
└── proxy.ts                           # Refresca sesión y protege /admin
supabase/
└── schema.sql                         # Esquema completo + RLS + seed
```

---

## 5. Roles y permisos

| Acción | Visitante | Editor | Admin |
|---|---|---|---|
| Ver prendas visibles | ✅ | ✅ | ✅ |
| Buscar y filtrar | ✅ | ✅ | ✅ |
| Crear/editar/eliminar prendas | ❌ | ✅ | ✅ |
| Subir/quitar fotos | ❌ | ✅ | ✅ |
| Marcar prenda visible/oculta | ❌ | ✅ | ✅ |
| Crear/editar/eliminar subcategorías | ❌ | ✅ | ✅ |
| Crear/eliminar usuarios | ❌ | ❌ | ✅ |
| Cambiar roles | ❌ | ❌ | ✅ |

La protección está **en la base de datos** (RLS), no solo en la UI. Aunque alguien llamara la API directamente, Postgres rechazaría las operaciones sin sesión válida.

---

## 6. FAQ

**¿Cómo cambio los colores?**
Edita las variables en [`src/app/globals.css`](./src/app/globals.css) (`--brand-green`, `--brand-blue`, etc.).

**¿Cuántas prendas y fotos aguanta el plan gratis?**
Supabase free: 500 MB de Postgres + 1 GB de Storage. A ~250 KB por foto comprimida, ~3.000–4.000 fotos. Más que suficiente.

**¿Cómo subo el logo de la institución?**
Coloca el archivo en `public/logo.png` y reemplaza el ícono de corazón en [`src/components/site/header.tsx`](./src/components/site/header.tsx) y [`src/app/login/page.tsx`](./src/app/login/page.tsx) por `<Image src="/logo.png" .../>`.

**¿Qué pasa si elimino una subcategoría con prendas?**
Las prendas quedan sin subcategoría asignada (no se borran). Reasígnalas editando cada prenda.

**Olvidé la contraseña de un editor.**
Como admin: en `/admin/usuarios` elimina al usuario y créalo de nuevo con una contraseña nueva.
