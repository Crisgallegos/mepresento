import {
  Gift,
  MapPin,
  MessageCircle,
  Nfc,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import "./trust-marquee.css";

const ITEMS = [
  { label: "90 días de prueba gratis", icon: Gift },
  { label: "Sin instalar apps", icon: Smartphone },
  { label: "Enlace, código QR y tarjeta NFC", icon: Nfc },
  { label: "Contacto directo por WhatsApp", icon: MessageCircle },
  { label: "Opiniones verificadas por invitación", icon: ShieldCheck },
  { label: "Hecho para profesionales en Chile", icon: MapPin },
] as const;

function MarqueeGroup({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul
      aria-hidden={duplicate || undefined}
      className={
        duplicate
          ? "mp-marquee-duplicate flex shrink-0 items-center gap-3 pr-3"
          : "flex shrink-0 items-center gap-3 pr-3"
      }
    >
      {ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <li
            key={item.label}
            className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-xs"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600/40 text-brand-200 ring-1 ring-white/15">
              <Icon size={15} aria-hidden="true" />
            </span>
            <span>{item.label}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function TrustBar() {
  return (
    <section
      aria-label="Características principales de mepresento"
      className="bg-brand-950 py-5"
    >
      <div className="mp-marquee-container mp-marquee-mask mx-auto max-w-6xl overflow-hidden px-4 sm:px-6 lg:px-8">
        <div className="mp-marquee-track">
          <MarqueeGroup />
          <MarqueeGroup duplicate />
        </div>
      </div>
    </section>
  );
}
