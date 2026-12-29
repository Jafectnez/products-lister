export interface Product {
  codigo: number;
  codigo_barras: string | null;
  producto: string;
  denominacion: string;
  cantidad: number;
  precio: number;
  precio_credito: number | null;
  /** Solo llegan al navegador para admins. */
  precio_costo?: number | null;
  proveedor?: string | null;
}

const normalize = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/**
 * Busca por nombre (sin importar tildes ni orden de palabras), código interno
 * o código de barras. Las coincidencias exactas de código van primero, que es
 * lo que necesitará un lector (escribe el código como un teclado).
 */
export function searchProducts(products: Product[], query: string): Product[] {
  const q = normalize(query);
  if (!q) return products;

  const terms = q.split(/\s+/);
  const exact: Product[] = [];
  const partial: Product[] = [];

  for (const p of products) {
    if (String(p.codigo) === q || normalize(p.codigo_barras ?? "") === q) exact.push(p);
    else {
      const name = normalize(`${p.producto} ${p.denominacion}`);
      if (terms.every((t) => name.includes(t))) partial.push(p);
    }
  }

  return [...exact, ...partial];
}

export const money = (value: number | null | undefined) =>
  value ? value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "N/A";
