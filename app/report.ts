import type { Product } from "@/lib/products";

export async function downloadReport(products: Product[]) {
  const XLSX = await import("xlsx"); // se descarga solo al usarlo

  const rows: Record<string, string | number | null>[] = products.map((p) => ({
    "Código": p.codigo,
    "Código de barras": p.codigo_barras,
    Producto: p.producto,
    "Denominación": p.denominacion,
    Etiquetas: p.etiquetas.join(", "),
    Proveedor: p.proveedor ?? "",
    Cantidad: p.cantidad,
    "Precio de Venta": p.precio,
    "Precio de Crédito": p.precio_credito,
    "Precio de Costo": p.precio_costo ?? null,
    Total: p.cantidad * (p.precio_costo ?? 0),
  }));

  rows.push({ Producto: "TOTAL INVENTARIO", Total: rows.reduce((sum, r) => sum + Number(r.Total), 0) });

  const sheet = XLSX.utils.json_to_sheet(rows);
  // Muestra los importes como 1,999.99 sin dejar de ser números en Excel.
  const header = Object.keys(rows[0]);
  for (const name of ["Precio de Venta", "Precio de Crédito", "Precio de Costo", "Total"]) {
    const c = header.indexOf(name);
    for (let r = 1; r <= rows.length; r++) {
      const cell = sheet[XLSX.utils.encode_cell({ r, c })];
      if (cell?.t === "n") cell.z = "#,##0.00";
    }
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Inventario");
  XLSX.writeFile(workbook, "Inventario.xlsx");
}
