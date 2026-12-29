-- Comprueba los permisos. Pegar completo en el SQL Editor de Supabase.
-- Requiere al menos un usuario 'admin' y uno 'empleado' en public.profiles.
-- Si algo falla se detiene con un error y no queda ningún cambio.
do $$
declare
  v_admin uuid := (select id from public.profiles where role = 'admin' limit 1);
  v_empleado uuid := (select id from public.profiles where role = 'empleado' limit 1);
  n integer;
begin
  if v_admin is null or v_empleado is null then
    raise exception 'Falta un usuario admin o empleado en public.profiles';
  end if;

  -- Producto temporal con código negativo (no gasta la numeración).
  insert into public.products (codigo, producto, precio) values (-1, 'PRUEBA PERMISOS', 1);
  insert into public.product_private (codigo, precio_costo) values (-1, 1);

  perform set_config('role', 'authenticated', true);

  -- Empleado: lee productos, no ve costos y no escribe.
  perform set_config('request.jwt.claims', json_build_object('sub', v_empleado)::text, true);
  select count(*) into n from public.products where codigo = -1;
  if n <> 1 then raise exception 'FALLO: el empleado no ve productos'; end if;
  select count(*) into n from public.product_private;
  if n <> 0 then raise exception 'FALLO: el empleado ve costos o proveedores'; end if;
  update public.products set precio = 2 where codigo = -1;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FALLO: el empleado puede editar'; end if;
  delete from public.products where codigo = -1;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FALLO: el empleado puede eliminar'; end if;
  begin
    insert into public.products (codigo, producto) values (-2, 'NO PERMITIDO');
    raise exception 'FALLO: el empleado puede crear';
  exception when insufficient_privilege then null;
  end;

  -- Usuario sin perfil: no ve nada.
  perform set_config('request.jwt.claims', json_build_object('sub', gen_random_uuid())::text, true);
  select count(*) into n from public.products;
  if n <> 0 then raise exception 'FALLO: un usuario sin perfil ve productos'; end if;

  -- Admin: ve costos, edita y elimina.
  perform set_config('request.jwt.claims', json_build_object('sub', v_admin)::text, true);
  select count(*) into n from public.product_private where codigo = -1;
  if n <> 1 then raise exception 'FALLO: el admin no ve costos'; end if;
  perform public.save_product(-1, null, 'PRUEBA PERMISOS', '', 5, 2, null, 1.5, 'Proveedor');
  delete from public.products where codigo = -1;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'FALLO: el admin no puede eliminar'; end if;

  perform set_config('role', 'none', true);
end
$$;

select 'Permisos correctos' as resultado;
