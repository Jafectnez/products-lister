"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { uniqueTags } from "@/lib/products";
import { createClient } from "@/lib/supabase/server";

const text = z.string().trim();
const amount = z.coerce.number().min(0, "Los valores no pueden ser negativos");
// Campo vacío = sin valor, no cero.
const optionalAmount = z.preprocess((v) => (v === "" ? null : v), amount.nullable());

const schema = z.object({
  codigo: z.preprocess((v) => (v ? v : null), z.coerce.number().int().nullable()),
  codigo_barras: text.transform((v) => v || null),
  producto: text.min(1, "Se necesita un nombre"),
  denominacion: text,
  cantidad: amount,
  precio: amount,
  precio_credito: optionalAmount,
  precio_costo: optionalAmount,
  proveedor: text.transform((v) => v || null),
  // Llegan separadas por comas y se guardan como lista.
  etiquetas: text.transform((v) => uniqueTags(v.split(","))),
});

// Los permisos los impone la base de datos (RLS), no estas funciones.
export async function saveProduct(formData: FormData): Promise<string | null> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return parsed.error.issues[0].message;

  const params = Object.fromEntries(Object.entries(parsed.data).map(([k, v]) => [`p_${k}`, v]));
  const { error } = await createClient().rpc("save_product", params);

  if (error) {
    if (error.code === "23505") return "Ese código de barras ya está asignado a otro producto";
    console.error("save_product", error);
    return "No se pudo guardar el producto";
  }

  revalidatePath("/");
  return null;
}

export async function deleteProduct(codigo: number): Promise<string | null> {
  const { data, error } = await createClient().from("products").delete().eq("codigo", codigo).select("codigo");

  if (error || !data?.length) return "No se pudo eliminar el producto";

  revalidatePath("/");
  return null;
}
