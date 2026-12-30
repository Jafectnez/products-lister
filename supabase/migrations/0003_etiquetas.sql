-- Etiquetas opcionales para categorizar productos.
alter table public.products add column etiquetas text[] not null default '{}';

-- save_product gana un parámetro. Se elimina la anterior para no dejar dos
-- versiones. p_etiquetas tiene valor por defecto: si no se envía, al editar se
-- conservan las que había.
drop function public.save_product(integer, text, text, text, numeric, numeric, numeric, numeric, text);

create function public.save_product(
  p_codigo integer, p_codigo_barras text, p_producto text, p_denominacion text,
  p_cantidad numeric, p_precio numeric, p_precio_credito numeric,
  p_precio_costo numeric, p_proveedor text, p_etiquetas text[] default null
) returns integer
language plpgsql security invoker set search_path = '' as
$$
declare
  v_codigo integer := p_codigo;
begin
  if v_codigo is null then
    insert into public.products (codigo_barras, producto, denominacion, cantidad, precio, precio_credito, etiquetas)
    values (p_codigo_barras, p_producto, p_denominacion, p_cantidad, p_precio, p_precio_credito, coalesce(p_etiquetas, '{}'))
    returning codigo into v_codigo;
  else
    update public.products set
      codigo_barras = p_codigo_barras, producto = p_producto, denominacion = p_denominacion,
      cantidad = p_cantidad, precio = p_precio, precio_credito = p_precio_credito,
      etiquetas = coalesce(p_etiquetas, etiquetas), updated_at = now()
    where codigo = v_codigo;
    if not found then
      raise exception 'Producto no encontrado o sin permiso';
    end if;
  end if;

  insert into public.product_private (codigo, precio_costo, proveedor)
  values (v_codigo, p_precio_costo, p_proveedor)
  on conflict (codigo) do update
    set precio_costo = excluded.precio_costo, proveedor = excluded.proveedor;

  return v_codigo;
end
$$;
