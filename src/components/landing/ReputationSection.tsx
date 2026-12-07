import { Lock, Quote, Send, ShieldCheck } from "lucide-react";
import { SectionHeader } from "@/components/landing/SectionHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Stars } from "@/components/ui/Stars";
import { getFeaturedReviewExample } from "@/lib/data/professionals";

const TRUST_POINTS = [
  {
    title: "Enlace personal",
    description:
      "Cada opinión llega desde un enlace que el profesional envía a su cliente después del servicio.",
    icon: Send,
  },
  {
    title: "Opiniones no editables",
    description:
      "El profesional puede responder, pero no editar ni borrar lo que su cliente escribió.",
    icon: Lock,
  },
  {
    title: "Lo patrocinado no altera la reputación",
    description:
      "Aparecer destacado en el directorio nunca cambia las calificaciones ni se presenta como mejor reputación.",
    icon: ShieldCheck,
  },
] as const;

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function ReputationSection() {
  const example = getFeaturedReviewExample();
  const { review } = example;

  return (
    <section aria-labelledby="reputacion-title" className="bg-surface py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="lg:col-span-5">
          <SectionHeader
            id="reputacion-title"
            eyebrow="Reputación"
            title="Opiniones que se ganan con trabajos reales"
            description="Tu reputación la construyen tus clientes, no la publicidad."
          />

          <ul className="mt-10 space-y-6">
            {TRUST_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <li key={point.title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 ring-1 ring-slate-200">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-brand-950">
                      {point.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {point.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="lg:col-span-7 lg:pt-4">
          <Card className="relative overflow-hidden p-6 sm:p-10">
            <Quote
              size={96}
              aria-hidden="true"
              className="pointer-events-none absolute -right-2 -top-2 text-brand-50"
            />

            <div className="relative flex flex-wrap items-center gap-2">
              <Badge tone="success" className="px-3 py-1 text-sm">
                <ShieldCheck size={14} aria-hidden="true" />
                Verificada por invitación
              </Badge>
              {review.isExample && <Badge tone="neutral">Ejemplo</Badge>}
            </div>

            <div className="relative mt-6 flex flex-wrap items-center justify-between gap-2">
              <Stars rating={review.rating} size={20} />
              <span className="text-sm text-slate-500">{review.createdAt}</span>
            </div>

            <blockquote className="relative mt-5">
              <p className="break-words text-xl font-medium leading-snug text-brand-950 sm:text-2xl">
                “{review.comment}”
              </p>
            </blockquote>

            <div className="relative mt-6 flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-700"
              >
                {getInitials(review.authorName)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-brand-950">
                  {review.authorName}
                </p>
                <p className="break-words text-sm text-slate-500">
                  Cliente de {example.professionalName},{" "}
                  {example.professionalCategory.toLowerCase()} en{" "}
                  {example.communeName}
                </p>
              </div>
            </div>

            {review.professionalReply && (
              <div className="relative mt-8 rounded-2xl bg-surface p-5 ring-1 ring-slate-100">
                <p className="text-sm font-semibold text-brand-950">
                  Respuesta de {example.professionalName}
                </p>
                <p className="mt-1.5 break-words text-sm leading-relaxed text-slate-600">
                  {review.professionalReply}
                </p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
}
