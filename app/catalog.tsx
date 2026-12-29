"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { money, searchProducts, type Product } from "@/lib/products";
import ProductDialog from "./product-dialog";
import { downloadReport } from "./report";

const STEP = 50;

export default function Catalog({ products, isAdmin }: { products: Product[]; isAdmin: boolean }) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(STEP);
  // undefined = cerrado, null = producto nuevo
  const [editing, setEditing] = useState<Product | null>();

  const results = searchProducts(products, query);

  return (
    <>
      <div className="sticky top-0 z-10 flex flex-wrap gap-2 bg-slate-50 py-3">
        <Input
          type="search"
          autoFocus
          aria-label="Buscar producto"
          placeholder="Buscar por nombre, código o código de barras"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setLimit(STEP); }}
          // Tras Enter (o un escaneo) el texto queda seleccionado para buscar el siguiente.
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.select()}
          className="h-11 min-w-[220px] flex-1 text-base"
        />
        {isAdmin && (
          <>
            <Button className="h-11 bg-emerald-600 hover:bg-emerald-700" onClick={() => setEditing(null)}>
              Nuevo producto
            </Button>
            <Button variant="outline" className="h-11" onClick={() => downloadReport(products)}>
              Generar reporte
            </Button>
          </>
        )}
      </div>

      <p className="mb-2 text-sm text-slate-500">{results.length} productos</p>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {results.slice(0, limit).map((p) => (
          <li key={p.codigo} className="flex flex-col rounded-xl border bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold leading-tight">
                  {p.producto}
                  {p.codigo_barras && (
                    <span className="ml-1 break-all text-xs font-normal text-slate-500">({p.codigo_barras})</span>
                  )}
                </h2>
                <p className="text-sm text-slate-500">
                  #{p.codigo}
                  {p.denominacion && ` · ${p.denominacion}`}
                </p>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${p.cantidad > 0 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                Inventario: {p.cantidad}
              </span>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-slate-500">Precio de venta</dt>
                <dd className="text-2xl font-bold text-emerald-700">{money(p.precio)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Crédito</dt>
                <dd className="text-lg font-semibold">{money(p.precio_credito)}</dd>
              </div>
              {isAdmin && (
                <>
                  <div>
                    <dt className="text-slate-500">Costo</dt>
                    <dd>{money(p.precio_costo)}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Proveedor</dt>
                    <dd>{p.proveedor || "N/A"}</dd>
                  </div>
                </>
              )}
            </dl>

            {isAdmin && (
              <Button variant="outline" size="sm" className="mt-3 self-end" onClick={() => setEditing(p)}>
                Editar
              </Button>
            )}
          </li>
        ))}
      </ul>

      {!results.length && <p className="py-12 text-center text-slate-500">Sin resultados.</p>}
      {results.length > limit && (
        <div className="py-4 text-center">
          <Button variant="outline" onClick={() => setLimit(limit + STEP)}>Mostrar más</Button>
        </div>
      )}

      {isAdmin && editing !== undefined && (
        <ProductDialog product={editing} onClose={() => setEditing(undefined)} />
      )}
    </>
  );
}
