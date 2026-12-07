import Link from "next/link";
import type React from "react";
import { cn } from "@/lib/utils/cn";
import "./shiny-button.css";

type ShinySize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<ShinySize, string> = {
  sm: "min-h-10 px-5 py-2 text-sm",
  md: "min-h-11 px-6 py-2.5 text-base",
  lg: "min-h-12 px-7 py-3 text-base",
};

interface ShinyButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: ShinySize;
}

export function ShinyButton({
  children,
  size = "md",
  className,
  type = "button",
  ...props
}: ShinyButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "shiny-cta touch-manipulation",
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      <span className="shiny-cta-inner">{children}</span>
    </button>
  );
}

interface ShinyButtonLinkProps extends React.ComponentProps<typeof Link> {
  size?: ShinySize;
}

export function ShinyButtonLink({
  children,
  size = "md",
  className,
  ...props
}: ShinyButtonLinkProps) {
  return (
    <Link
      className={cn(
        "shiny-cta touch-manipulation",
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      <span className="shiny-cta-inner">{children}</span>
    </Link>
  );
}

