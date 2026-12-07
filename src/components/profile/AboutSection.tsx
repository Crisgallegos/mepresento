import { Briefcase } from "lucide-react";
import { Card } from "@/components/ui/Card";

type Props = {
  bio: string;
  yearsExperience?: number;
};

export function AboutSection({ bio, yearsExperience }: Props) {
  const paragraphs = bio
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <section aria-labelledby="sobre-mi-heading">
      <Card className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="sobre-mi-heading"
            className="text-lg font-bold tracking-tight text-brand-950 sm:text-xl"
          >
            Sobre mí
          </h2>

          {yearsExperience !== undefined && yearsExperience > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium tabular-nums text-brand-800">
              <Briefcase size={15} aria-hidden="true" className="shrink-0" />
              <span>
                {yearsExperience}{" "}
                {yearsExperience === 1
                  ? "año de experiencia"
                  : "años de experiencia"}
              </span>
            </span>
          )}
        </div>

        <div className="mt-4 space-y-3.5">
          {paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className="break-words text-base leading-relaxed text-slate-700"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </Card>
    </section>
  );
}

