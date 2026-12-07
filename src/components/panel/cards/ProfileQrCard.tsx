"use client";

import { Check, Copy, Download, Printer } from "lucide-react";
import QRCode from "qrcode";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type Props = {
  slug: string;
  qrUrl: string;
  qrSvgMarkup: string;
};

export function ProfileQrCard({ slug, qrUrl, qrSvgMarkup }: Props) {
  const [copied, setCopied] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState("");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(qrUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  }

  function handleDownloadSvg() {
    const blob = new Blob([qrSvgMarkup], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `qr-mepresento-${slug}.svg`;
    link.click();
    URL.revokeObjectURL(url);
    setDownloadStatus("Código QR descargado en formato SVG.");
  }

  async function handleDownloadPng() {
    try {
      const dataUrl = await QRCode.toDataURL(qrUrl, {
        width: 1024,
        margin: 4,
        errorCorrectionLevel: "M",
        color: {
          dark: "#172554",
          light: "#FFFFFF",
        },
      });
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `qr-mepresento-${slug}.png`;
      link.click();
      setDownloadStatus("Código QR descargado en formato PNG de alta resolución.");
    } catch {
      setDownloadStatus("No se pudo generar el archivo PNG.");
    }
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
        {/* Vista del QR */}
        <div className="flex justify-center md:col-span-4">
          <div
            role="img"
            aria-label={`Código QR hacia ${qrUrl}`}
            className="w-52 max-w-full rounded-2xl border border-slate-200 bg-white p-3 shadow-xs [&>svg]:h-auto [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: qrSvgMarkup }}
          />
        </div>

        {/* Controles y consejos */}
        <div className="space-y-4 md:col-span-8">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-brand-950">
              Código QR de tu perfil público
            </h2>
            <p className="text-sm text-slate-600">
              Cualquier cliente puede escanear este código con la cámara de su
              celular para abrir tu perfil al instante.
            </p>
            <p
              translate="no"
              className="break-all pt-1 text-sm font-semibold text-brand-800"
            >
              {qrUrl}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={handleDownloadPng}
            >
              <Download size={16} aria-hidden="true" />
              <span>Descargar PNG</span>
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleDownloadSvg}
            >
              <Download size={16} aria-hidden="true" />
              <span>Descargar SVG</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={handleCopy}
            >
              {copied ? (
                <>
                  <Check size={16} aria-hidden="true" />
                  <span>Enlace copiado</span>
                </>
              ) : (
                <>
                  <Copy size={16} aria-hidden="true" />
                  <span>Copiar enlace</span>
                </>
              )}
            </Button>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl bg-surface p-3.5 text-sm text-slate-600">
            <Printer
              size={18}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-brand-700"
            />
            <p className="leading-relaxed">
              <strong className="text-brand-950">Consejos de impresión:</strong>{" "}
              imprímelo con un tamaño mínimo de 3 × 3 cm, mantén siempre el
              borde blanco alrededor y evita fondos oscuros o con textura detrás
              del código.
            </p>
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            {copied ? "Enlace del QR copiado al portapapeles." : downloadStatus}
          </p>
        </div>
      </div>
    </Card>
  );
}

