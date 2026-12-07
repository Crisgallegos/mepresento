import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import type { Professional } from "@/types";

type AvatarSize = "md" | "lg" | "xl";

const SIZE_CONFIG: Record<
  AvatarSize,
  { containerClass: string; pixels: number; textClass: string }
> = {
  md: {
    containerClass: "h-16 w-16",
    pixels: 64,
    textClass: "text-base",
  },
  lg: {
    containerClass: "h-20 w-20",
    pixels: 80,
    textClass: "text-lg",
  },
  xl: {
    containerClass: "h-24 w-24 sm:h-28 sm:w-28",
    pixels: 112,
    textClass: "text-xl sm:text-2xl",
  },
};

type Props = {
  professional: Pick<
    Professional,
    "fullName" | "initials" | "avatarColorClass" | "avatarUrl"
  >;
  size?: AvatarSize;
  decorative?: boolean;
  priority?: boolean;
  className?: string;
};

export function ProfessionalAvatar({
  professional,
  size = "lg",
  decorative = false,
  priority = false,
  className,
}: Props) {
  const config = SIZE_CONFIG[size];

  if (professional.avatarUrl) {
    return (
      <div
        aria-hidden={decorative ? "true" : undefined}
        className={cn(
          "relative shrink-0 overflow-hidden rounded-full bg-slate-100 shadow-sm",
          config.containerClass,
          className
        )}
      >
        <Image
          src={professional.avatarUrl}
          alt={
            decorative
              ? ""
              : `Imagen de perfil ficticia de ${professional.fullName}`
          }
          width={config.pixels}
          height={config.pixels}
          priority={priority}
          className="h-full w-full rounded-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-bold shadow-sm",
        config.containerClass,
        config.textClass,
        professional.avatarColorClass,
        className
      )}
    >
      {professional.initials}
    </div>
  );
}

