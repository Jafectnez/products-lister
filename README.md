## Listador de Productos

Aplicacion para listar los productos con sus precios e inventario.

Next.js + Supabase. Requiere Node 24.

### Puesta en marcha

1. Crear un proyecto en Supabase.
2. En *SQL Editor*, ejecutar `supabase/migrations/0001_init.sql`.
3. En *Authentication*, desactivar el registro público y crear los usuarios.
4. Dar acceso a cada usuario (rol `admin` o `empleado`):

   ```sql
   insert into public.profiles (id, role)
   select id, 'admin' from auth.users where email = 'correo@ejemplo.com';
   ```

5. Copiar `.env.example` a `.env.local` y completarlo.
6. `npm install` y `npm run dev`.
