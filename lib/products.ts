export interface Product {
  codigo: number;
  codigo_barras: string | null;
  producto: string;
  denominacion: string;
  cantidad: number;
  precio: number;
  precio_credito: number | null;
  etiquetas: string[];
  /** Solo llegan al navegador para admins. */
  precio_costo?: number | null;
  proveedor?: string | null;
}

const normalize = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Para comparar etiquetas: "Lácteos" y "lacteos" son la misma. */
export const tagKey = normalize;

/** Etiquetas sin repetidas, conservando cómo se escribió la primera. */
export function uniqueTags(tags: string[]): string[] {
  const byKey = new Map<string, string>();
  for (const tag of tags) {
    const clean = tag.trim().replace(/\s+/g, " ");
    if (clean && !byKey.has(tagKey(clean))) byKey.set(tagKey(clean), clean);
  }
  return Array.from(byKey.values());
}

/**
 * Busca por nombre (sin importar tildes ni orden de palabras)
 * o código de barras. Las coincidencias exactas de código de barras van primero, que es
 * lo que necesitará un lector (escribe el código como un teclado).
 */
export function searchProducts(products: Product[], query: string): Product[] {
  const q = normalize(query);
  if (!q) return products;

  const terms = q.split(/\s+/);
  const exact: Product[] = [];
  const partial: Product[] = [];

  for (const p of products) {
    if (normalize(p.codigo_barras ?? "") === q) exact.push(p);
    else {
      const name = normalize(`${p.producto} ${p.denominacion}`);
      if (terms.every((t) => name.includes(t))) partial.push(p);
    }
  }

  return [...exact, ...partial];
}

export const money = (value: number | null | undefined) =>
  value ? value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "N/A";
