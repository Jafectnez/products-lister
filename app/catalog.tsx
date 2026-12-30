"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { money, searchProducts, tagKey, uniqueTags, type Product } from "@/lib/products";
import ProductDialog from "./product-dialog";
import { downloadReport } from "./report";
import Scanner from "./scanner";
import { useLiveProducts } from "./use-live-products";

const STEP = 50;

export default function Catalog({ products, isAdmin }: { products: Product[]; isAdmin: boolean }) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(STEP);
  // undefined = cerrado, null = producto nuevo
  const [editing, setEditing] = useState<Product | null>();

  const [scanning, setScanning] = useState(false);
  // Último código leído con la cámara, para ofrecer crearlo si no existe.
  const [scanned, setScanned] = useState("");
  // Código de barras con el que se abre un producto nuevo.
  const [newBarcode, setNewBarcode] = useState("");

  const searchRef = useRef<HTMLInputElement>(null);

  useLiveProducts();

  // Solo con mouse: en pantallas táctiles el foco abriría el teclado al entrar.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) searchRef.current?.focus();
  }, []);

  // Clave de la etiqueta elegida; "" = todas.
  const [selectedTag, setSelectedTag] = useState("");
  const tags = uniqueTags(products.flatMap((p) => p.etiquetas)).sort((a, b) => a.localeCompare(b, "es"));
  // Si la etiqueta elegida ya no existe (la quitaron), se muestran todas.
  const tag = tags.some((t) => tagKey(t) === selectedTag) ? selectedTag : "";
  const filterBy = (key: string) => { setSelectedTag(key); setLimit(STEP); };

  const results = searchProducts(products, query).filter((p) => !tag || p.etiquetas.some((t) => tagKey(t) === tag));

  return (
    <>
      <div className="sticky top-0 z-10 flex flex-wrap gap-2 bg-slate-50 py-3">
        <Input
          type="search"
          ref={searchRef}
          aria-label="Buscar producto"
          placeholder="Buscar por nombre o código de barras"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setLimit(STEP); }}
          // Tras Enter (o un escaneo) el texto queda seleccionado para buscar el siguiente.
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.select()}
          className="h-11 basis-full text-base md:text-base lg:basis-0 lg:flex-1"
        />
        <Button variant="outline" className="h-11 flex-1 lg:flex-none" onClick={() => setScanning(true)}>
          Escanear
        </Button>
        {isAdmin && (
          <>
            <Button className="h-11 flex-1 bg-emerald-600 px-2 hover:bg-emerald-700 lg:flex-none lg:px-4" onClick={() => { setNewBarcode(""); setEditing(null); }}>
              Nuevo producto
            </Button>
            <Button variant="outline" className="h-11 flex-1 px-2 lg:flex-none lg:px-4" onClick={() => downloadReport(products)}>
              Reporte
            </Button>
          </>
        )}
      </div>

      {tags.length > 0 && (
        <div role="group" aria-label="Filtrar por etiqueta" className="mb-3 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
          {["", ...tags].map((t) => {
            const active = tagKey(t) === tag;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={active}
                onClick={() => filterBy(tagKey(t))}
                className={`h-9 shrink-0 rounded-full border px-3 text-sm ${active ? "border-emerald-600 bg-emerald-600 text-white" : "bg-white text-slate-700"}`}
              >
                {t || "Todas"}
              </button>
            );
          })}
        </div>
      )}

      <p className="mb-2 text-sm text-slate-500">{results.length} productos</p>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {results.slice(0, limit).map((p) => (
          <li key={p.codigo} className="flex flex-col rounded-xl border bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold leading-tight">
                  {p.producto}
                  {p.codigo_barras && (
                    <span className="ml-1 inline-block text-xs font-normal text-slate-500">({p.codigo_barras})</span>
                  )}
                </h2>
                {p.denominacion && <p className="text-sm text-slate-500">{p.denominacion}</p>}
              </div>
              <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${p.cantidad > 0 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                Inventario: {p.cantidad}
              </span>
            </div>

            {p.etiquetas.length > 0 && (
              <ul aria-label="Etiquetas" className="mt-2 flex flex-wrap gap-1">
                {p.etiquetas.map((t) => (
                  <li key={t} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{t}</li>
                ))}
              </ul>
            )}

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
              <Button variant="outline" className="mt-3 h-11 w-full sm:h-9 sm:w-auto sm:self-end" onClick={() => setEditing(p)}>
                Editar
              </Button>
            )}
          </li>
        ))}
      </ul>

      {!results.length && (
        <div className="space-y-3 py-12 text-center text-slate-500">
          <p>Sin resultados.</p>
          {isAdmin && !tag && scanned && query === scanned && (
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { setNewBarcode(scanned); setEditing(null); }}>
              Crear producto con este código
            </Button>
          )}
        </div>
      )}
      {results.length > limit && (
        <div className="py-4 text-center">
          <Button variant="outline" onClick={() => setLimit(limit + STEP)}>Mostrar más</Button>
        </div>
      )}

      {isAdmin && editing !== undefined && (
        <ProductDialog product={editing} initialBarcode={newBarcode} onClose={() => setEditing(undefined)} />
      )}

      {scanning && (
        <Scanner
          onClose={() => setScanning(false)}
          onScan={(code) => { setScanning(false); setScanned(code); setQuery(code); filterBy(""); }}
        />
      )}
    </>
  );
}
