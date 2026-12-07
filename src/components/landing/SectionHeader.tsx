import { cn } from "@/lib/utils/cn";

type Tone = "light" | "dark";

export function Eyebrow({
  children,
  tone = "light",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 text-sm font-semibold",
        tone === "light" ? "text-brand-700" : "text-brand-300",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          tone === "light" ? "bg-brand-600" : "bg-brand-400"
        )}
      />
      {children}
    </p>
  );
}

type SectionHeaderProps = {
  id: string;
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  tone?: Tone;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeader({
  id,
  eyebrow,
  title,
  description,
  tone = "light",
  align = "left",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
      <h2
        id={id}
        className={cn(
          "mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl",
          tone === "light" ? "text-brand-950" : "text-white"
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-4 text-pretty text-base leading-relaxed sm:text-lg",
            tone === "light" ? "text-slate-600" : "text-brand-100"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}

