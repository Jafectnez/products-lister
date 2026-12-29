"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Product } from "@/lib/products";
import { deleteProduct, saveProduct } from "./actions";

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
];

export default function ProductDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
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
    <dialog ref={ref} onClose={onClose} className="w-[min(440px,95vw)] rounded-2xl p-0 shadow-xl backdrop:bg-black/40">
      {/* onSubmit en lugar de action: así los campos no se vacían si hay un error */}
      <form
        className="space-y-3 p-6"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          run(() => saveProduct(data));
        }}
      >
        <h2 className="text-xl font-bold">{product ? `Editar producto #${product.codigo}` : "Nuevo producto"}</h2>
        <input type="hidden" name="codigo" value={product?.codigo ?? ""} />

        {FIELDS.map(([name, label, type, required]) => (
          <label key={name} className="block space-y-1 text-sm font-medium">
            <span>{label}</span>
            <Input
              name={name}
              type={type}
              required={required}
              min={type === "number" ? 0 : undefined}
              step={type === "number" ? (name === "cantidad" ? "any" : "0.01") : undefined}
              defaultValue={product?.[name] ?? ""}
              // Un lector envía Enter al final: que no guarde el formulario.
              onKeyDown={name === "codigo_barras" ? (e) => e.key === "Enter" && e.preventDefault() : undefined}
            />
          </label>
        ))}

        {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}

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
          <div className="flex justify-between gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            {product && (
              <Button type="button" variant="destructive" onClick={() => setConfirmDelete(true)}>Eliminar</Button>
            )}
            <Button type="submit" disabled={pending} className="bg-emerald-600 hover:bg-emerald-700">
              {pending ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        )}
      </form>
    </dialog>
  );
}
