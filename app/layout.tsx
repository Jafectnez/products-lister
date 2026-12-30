import type { Metadata } from "next";
import "./globals.css";

const title = "Listador de Productos";
const description = "Consulta de precios e inventario.";

export const metadata: Metadata = {
  title,
  description,
  // Vista previa al compartir el enlace. La imagen es app/opengraph-image.png.
  openGraph: { title, description, siteName: title, type: "website", locale: "es" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen !bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
