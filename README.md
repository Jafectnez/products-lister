## Listador de Productos

Aplicacion para listar los productos con sus precios e inventario.

Next.js + Supabase. Requiere Node 24.

### Configurar Supabase

1. Crear un proyecto en [Supabase](https://supabase.com).
2. En *SQL Editor*, pegar y ejecutar completos estos archivos de `supabase/migrations/`, **en este orden y una sola vez cada uno**:

   | Archivo | Qué hace |
   | --- | --- |
   | `0001_init.sql` | Crea las tablas, las funciones y las reglas de acceso |
   | `0002_realtime.sql` | Muestra al instante en las demás pantallas los cambios de un admin |
   | `0003_etiquetas.sql` | Agrega las etiquetas de los productos y el filtro por etiqueta |

   En una base ya instalada, ejecutar solo los que falten, antes de desplegar el código que los usa.
3. En *Authentication*, desactivar el registro público (*Allow new users to sign up*).
4. En *Authentication > Users > Add user*, crear dos usuarios: uno será el admin y otro el empleado. El correo es indiferente. Marcar *Auto Confirm User*.
5. En *SQL Editor*, asignar el rol a cada uno, cambiando los dos correos por los que se usaron:

   ```sql
   insert into public.profiles (id, role)
   select id, case email
     when 'admin@ejemplo.com' then 'admin'
     else 'empleado'
   end
   from auth.users
   where email in ('admin@ejemplo.com', 'empleado@ejemplo.com')
   on conflict (id) do update set role = excluded.role;
   ```

   Debe indicar 2 filas afectadas. Un usuario sin fila en `profiles` no ve ningún dato.

6. En *SQL Editor*, pegar y ejecutar todo `supabase/tests/permisos.sql`. No asigna permisos: comprueba que los roles funcionan y debe responder `Permisos correctos`. No deja datos de prueba.

| Rol | Puede |
| --- | --- |
| `admin` | Ver, crear, editar y eliminar productos; ver costo y proveedor; descargar el reporte |
| `empleado` | Solo consultar productos, precios e inventario |

### Variables de entorno

Las dos se obtienen en el panel de Supabase, en los ajustes del proyecto (API):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

No usar la clave secreta (`service_role`): la app no la necesita.

### Ejecutar en local

1. Copiar `.env.example` a `.env.local` y completarlo.
2. `npm install`
3. `npm run dev`

### Desplegar en Vercel

1. Importar el repositorio en Vercel.
2. Agregar las dos variables de entorno en *Settings > Environment Variables*.
3. Desplegar. Si se cambian las variables, hay que volver a desplegar.
