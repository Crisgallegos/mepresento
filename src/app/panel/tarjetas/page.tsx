import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import QRCode from "qrcode";
import { CardList } from "@/components/panel/cards/CardList";
import { LinkCardForm } from "@/components/panel/cards/LinkCardForm";
import { ProfileQrCard } from "@/components/panel/cards/ProfileQrCard";
import { Card } from "@/components/ui/Card";
import { getRealPanelCards } from "@/lib/data/panel-extended-real";
import { getRealPanelBundle } from "@/lib/data/panel-real";
import { getSiteUrl } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Tarjeta NFC y QR",
};

export default async function PanelCardsPage() {
  const [{ professional }, cards] = await Promise.all([
    getRealPanelBundle(),
    getRealPanelCards(),
  ]);

  const qrUrl = `${getSiteUrl()}/p/${professional.slug}?src=qr`;
  const qrSvgMarkup = await QRCode.toString(qrUrl, {
    type: "svg",
    margin: 4,
    errorCorrectionLevel: "M",
    color: {
      dark: "#172554",
      light: "#FFFFFF",
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
          Tarjeta NFC y código QR
        </h1>
        <p className="mt-1 text-base text-slate-600">
          Comparte tu perfil en persona con tu código QR descargable o con tus
          tarjetas NFC vinculadas.
        </p>
      </div>

      <ProfileQrCard
        slug={professional.slug}
        qrUrl={qrUrl}
        qrSvgMarkup={qrSvgMarkup}
      />

      <CardList initialCards={cards} />

      <LinkCardForm />

      <Card className="border-brand-100 bg-brand-50/50 p-5">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 shadow-xs">
            <ShieldCheck size={18} aria-hidden="true" />
          </span>
          <div className="space-y-1.5 text-sm text-brand-950">
            <h2 className="font-bold">
              ¿Qué pasa si pierdes una tarjeta NFC?
            </h2>
            <p className="leading-relaxed text-slate-700">
              En tu tarjeta NFC <strong>no se guarda ningún dato personal</strong>{" "}
              (ni tu RUT, ni claves, ni teléfonos): solo contiene un enlace corto
              a tu perfil. Si la pierdes o te la roban, puedes bloquearla desde
              aquí para que deje de abrir tu perfil de inmediato, y si cambias
              tu dirección pública más adelante, tus tarjetas activas siguen
              funcionando sin tener que reemplazarlas.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
