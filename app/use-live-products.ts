import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

/**
 * Vuelve a pedir los productos al servidor cuando alguien los cambia. El aviso
 * solo sirve de señal: los datos llegan por la consulta normal, con sus permisos.
 */
export function useLiveProducts() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let timer: ReturnType<typeof setTimeout>;
    let channel: ReturnType<typeof supabase.channel> | undefined;
    let closed = false;

    // Agrupa varios cambios seguidos. Sin conexión no se intenta: Next
    // recargaría la página entera y se perdería lo que hay en pantalla.
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => navigator.onLine && router.refresh(), 500);
    };

    // El token debe estar puesto antes de suscribirse, o la base no envía nada.
    supabase.realtime.setAuth().then(() => {
      if (closed) return;
      channel = supabase
        .channel("products")
        .on("postgres_changes", { event: "*", schema: "public", table: "products" }, refresh)
        // También al (re)conectar, para recuperar lo ocurrido mientras tanto.
        .subscribe((status) => status === "SUBSCRIBED" && refresh());
    });

    // Los celulares cortan la conexión al apagar la pantalla o cambiar de app.
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      closed = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      if (channel) supabase.removeChannel(channel);
    };
  }, [router]);
}
