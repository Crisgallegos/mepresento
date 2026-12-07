import { CheckCircle2, Clock, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

type NonActiveStatus = "used" | "expired" | "invalid";

type Props = {
  status: NonActiveStatus;
  professionalName?: string;
  isExample?: boolean;
};

const CONTENT: Record<
  NonActiveStatus,
  {
    title: string;
    description: string;
    hint: string;
    icon: typeof CheckCircle2;
    iconBg: string;
  }
> = {
  used: {
    title: "Este enlace ya fue utilizado",
    description:
      "Ya recibimos la opinión asociada a esta invitación. Cada enlace funciona una sola vez para cuidar la transparencia.",
    hint: "Si contrataste un nuevo servicio más adelante, el profesional puede enviarte una nueva invitación.",
    icon: CheckCircle2,
    iconBg: "bg-emerald-50 text-emerald-700",
  },
  expired: {
    title: "Este enlace de invitación venció",
    description:
      "El plazo disponible para dejar tu opinión con este enlace ya terminó.",
    hint: "Si todavía quieres compartir tu experiencia, puedes pedirle al profesional que te envíe un enlace nuevo.",
    icon: Clock,
    iconBg: "bg-amber-50 text-amber-700",
  },
  // Mensaje neutro idéntico para enlaces revocados o tokens inexistentes
  invalid: {
    title: "Este enlace no está disponible",
    description:
      "No podemos abrir este formulario de opinión. Es posible que el enlace esté incompleto o ya no se encuentre activo.",
    hint: "Verifica que hayas copiado la dirección completa o consulta directamente con el profesional.",
    icon: ShieldAlert,
    iconBg: "bg-slate-100 text-slate-700",
  },
};

export function InviteStatus({ status, professionalName, isExample }: Props) {
  const info = CONTENT[status];
  const Icon = info.icon;

  return (
    <Card className="p-6 text-center sm:p-8">
      {isExample && status !== "invalid" && (
        <div className="mb-4 flex justify-center">
          <Badge tone="neutral">Ejemplo</Badge>
        </div>
      )}

      <span
        className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${info.iconBg}`}
      >
        <Icon size={28} aria-hidden="true" />
      </span>

      <h1 className="mt-5 text-balance text-2xl font-bold tracking-tight text-brand-950">
        {info.title}
      </h1>

      {professionalName && status !== "invalid" && (
        <p className="mt-2 text-sm font-semibold text-brand-700">
          Invitación de {professionalName}
        </p>
      )}

      <p className="mt-3 text-base leading-relaxed text-slate-600">
        {info.description}
      </p>

      <p className="mt-4 rounded-xl bg-surface px-4 py-3 text-sm leading-relaxed text-slate-600">
        {info.hint}
      </p>
    </Card>
  );
}

