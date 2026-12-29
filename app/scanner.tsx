"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/** Abre la cámara trasera y devuelve el primer código de barras que lea. */
export default function Scanner({ onScan, onClose }: { onScan: (code: string) => void; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const onScanRef = useRef(onScan);
  onScanRef.current = onScan;
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal();

    let cancelled = false;
    let stop: (() => void) | undefined;

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("La cámara solo está disponible en una conexión segura (https).");
        return;
      }
      // La librería se descarga solo al escanear.
      const [{ BrowserMultiFormatReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([
        import("@zxing/browser"),
        import("@zxing/library"),
      ]);
      if (cancelled) return;

      const { EAN_13, EAN_8, UPC_A, UPC_E, CODE_128, CODE_39 } = BarcodeFormat;
      const reader = new BrowserMultiFormatReader(
        new Map<any, any>([
          [DecodeHintType.POSSIBLE_FORMATS, [EAN_13, EAN_8, UPC_A, UPC_E, CODE_128, CODE_39]],
          [DecodeHintType.TRY_HARDER, true],
        ])
      );

      let done = false;
      const controls = await reader.decodeFromConstraints(
        { video: { facingMode: "environment", width: { ideal: 1280 } } },
        videoRef.current!,
        (result) => {
          if (!result || done || cancelled) return;
          done = true;
          navigator.vibrate?.(100);
          onScanRef.current(result.getText());
        }
      );
      if (cancelled) controls.stop();
      else stop = () => controls.stop();
    }

    start().catch((e: Error) => {
      if (cancelled) return;
      setError(
        e.name === "NotAllowedError"
          ? "Sin permiso para usar la cámara. Actívalo en los ajustes del navegador."
          : "No se pudo abrir la cámara."
      );
    });

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return (
    <dialog ref={dialogRef} onClose={onClose} className="w-[min(440px,95vw)] rounded-2xl p-4 shadow-xl backdrop:bg-black/70">
      <h2 className="mb-3 text-lg font-bold">Escanear código de barras</h2>
      {error ? (
        <p role="alert" className="py-6 text-sm font-medium text-red-600">{error}</p>
      ) : (
        <div className="relative overflow-hidden rounded-xl bg-black">
          {/* playsInline evita que iPhone abra el video en pantalla completa */}
          <video ref={videoRef} autoPlay muted playsInline className="aspect-[4/3] w-full object-cover" />
          <div className="pointer-events-none absolute inset-x-8 top-1/2 h-0.5 bg-red-500/80" />
        </div>
      )}
      <Button type="button" variant="outline" className="mt-3 w-full" onClick={onClose}>
        Cancelar
      </Button>
    </dialog>
  );
}
