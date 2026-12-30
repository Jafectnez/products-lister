-- Avisa en tiempo real a las sesiones abiertas cuando cambian los productos.
-- Basta con `products`: save_product siempre la actualiza, aunque solo cambie
-- el costo o el proveedor, así que product_private no necesita publicarse.
alter publication supabase_realtime add table public.products;
