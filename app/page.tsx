import Image from "next/image";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/products";
import { createClient } from "@/lib/supabase/server";
import Catalog from "./catalog";
import { logout } from "./login/actions";

const PAGE = 1000; // máximo de filas por consulta en Supabase

async function getProducts(isAdmin: boolean) {
  const supabase = createClient();
  const columns = "codigo,codigo_barras,producto,denominacion,cantidad,precio,precio_credito,etiquetas";
  const products: Product[] = [];

  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("products")
      .select(isAdmin ? `${columns},product_private(precio_costo,proveedor)` : columns)
      .order("codigo")
      .range(from, from + PAGE - 1);
    if (error) throw new Error(error.message);

    for (const { product_private, ...row } of data as any[]) {
      products.push({ ...row, ...product_private });
    }
    if (data.length < PAGE) return products;
  }
}

export default async function Page() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  const isAdmin = profile?.role === "admin";

  return (
    <>
      <header className="bg-emerald-700 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            {/* El mismo archivo que se usa de favicon. */}
            <Image src="/icon.svg" alt="" width={40} height={40} unoptimized className="shrink-0" />
            <div className="min-w-0">
              <h1 className="text-lg font-bold">Listador de Productos</h1>
              <p className="truncate text-xs text-emerald-100">
                {user.email}
                {profile && ` · ${isAdmin ? "Administrador" : "Empleado"}`}
              </p>
            </div>
          </div>
          <form action={logout}>
            <Button type="submit" variant="ghost" className="text-white hover:bg-emerald-600 hover:text-white">
              Salir
            </Button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4">
        {profile ? (
          <Catalog products={await getProducts(isAdmin)} isAdmin={isAdmin} />
        ) : (
          <p className="py-12 text-center">Tu cuenta aún no tiene acceso. Pide a un administrador que la active.</p>
        )}
      </main>
    </>
  );
}
