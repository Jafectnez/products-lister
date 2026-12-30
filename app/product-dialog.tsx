"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Product } from "@/lib/products";
import { deleteProduct, saveProduct } from "./actions";
import Scanner from "./scanner";

type Field = [name: keyof Product, label: string, type: "text" | "number", required?: boolean];

const FIELDS: Field[] = [
  ["producto", "Nombre", "text", true],
  ["denominacion", "Denominación", "text"],
  ["codigo_barras", "Código de barras (opcional)", "text"],
  ["cantidad", "Cantidad en inventario", "number", true],
  ["precio", "Precio de venta", "number", true],
  ["precio_credito", "Precio de crédito", "number"],
  ["precio_costo", "Precio de costo", "number"],
  ["proveedor", "Proveedor (opcional)", "text"],
  ["etiquetas", "Etiquetas (opcional, separadas por comas)", "text"],
];

interface Props {
  product: Product | null;
  /** Solo para productos nuevos. */
  initialBarcode?: string;
  onClose: () => void;
}

export default function ProductDialog({ product, initialBarcode, onClose }: Props) {
  const barcodeRef = useRef<HTMLInputElement>(null);
  const [scanning, setScanning] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
    // Foco en el diálogo y no en el primer campo, para no abrir el teclado solo.
    ref.current?.focus();
  }, []);

  const run = (action: () => Promise<string | null>) =>
    startTransition(async () => {
      try {
        const message = await action();
        if (message) setError(message);
        else onClose();
      } catch {
        setError("No se pudo conectar. Intenta de nuevo.");
      }
    });

  return (
    <>
    <dialog ref={ref} onClose={onClose} tabIndex={-1}
      // Pantalla completa en celular; ventana centrada desde tablet.
      className="m-0 h-[100dvh] max-h-none w-screen max-w-none p-0 shadow-xl backdrop:bg-black/40 sm:m-auto sm:h-fit sm:max-h-[90dvh] sm:w-[560px] sm:rounded-2xl">
      {/* onSubmit en lugar de action: así los campos no se vacían si hay un error */}
      <form
        className="grid grid-cols-2 content-start gap-3 px-4 pt-4 sm:px-6 sm:pt-6"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          run(() => saveProduct(data));
        }}
      >
        <h2 className="col-span-2 text-xl font-bold">{product ? `Editar producto #${product.codigo}` : "Nuevo producto"}</h2>
        <input type="hidden" name="codigo" value={product?.codigo ?? ""} />

        {FIELDS.map(([name, label, type, required]) => (
          <label key={name} className={`flex flex-col justify-end gap-1 text-sm font-medium ${type === "text" ? "col-span-2" : ""}`}>
            <span>{label}</span>
            <span className="flex gap-2">
            <Input
              ref={name === "codigo_barras" ? barcodeRef : undefined}
              name={name}
              type={type}
              inputMode={type === "number" ? "decimal" : undefined}
              required={required}
              min={type === "number" ? 0 : undefined}
              step={type === "number" ? (name === "cantidad" ? "any" : "0.01") : undefined}
              defaultValue={
                name === "etiquetas"
                  ? product?.etiquetas.join(", ")
                  : product?.[name] ?? (name === "codigo_barras" ? initialBarcode : "") ?? ""
              }
              // Un lector envía Enter al final: que no guarde el formulario.
              onKeyDown={name === "codigo_barras" ? (e) => e.key === "Enter" && e.preventDefault() : undefined}
            />
            {name === "codigo_barras" && (
              <Button type="button" variant="outline" onClick={() => setScanning(true)}>
                Escanear
              </Button>
            )}
            </span>
          </label>
        ))}

        {/* Botones siempre visibles al final de la pantalla. */}
        <div className="sticky bottom-0 col-span-2 -mx-4 border-t bg-white px-4 py-3 sm:-mx-6 sm:px-6">
        {error && <p role="alert" className="mb-2 text-sm font-medium text-red-600">{error}</p>}

        {confirmDelete ? (
          <div className="space-y-2">
            <p className="font-semibold text-red-600">¿Seguro que desea eliminar el producto?</p>
            <div className="flex justify-between">
              <Button type="button" variant="outline" onClick={() => setConfirmDelete(false)}>No</Button>
              <Button type="button" variant="destructive" disabled={pending} onClick={() => run(() => deleteProduct(product!.codigo))}>
                Sí, eliminar
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex justify-between gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            {product && (
              <Button type="button" variant="destructive" onClick={() => setConfirmDelete(true)}>Eliminar</Button>
            )}
            <Button type="submit" disabled={pending} className="bg-emerald-600 hover:bg-emerald-700">
              {pending ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        )}
        </div>
      </form>
    </dialog>
    {/* Fuera del diálogo del producto: así su cierre no cierra también este. */}
    {scanning && (
      <Scanner
        onClose={() => setScanning(false)}
        onScan={(code) => {
          setScanning(false);
          if (barcodeRef.current) barcodeRef.current.value = code;
        }}
      />
    )}
    </>
  );
}
