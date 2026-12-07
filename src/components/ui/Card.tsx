import { cn } from "@/lib/utils/cn";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-(--radius-card) border border-slate-100 bg-white shadow-(--shadow-card)",
        className
      )}
      {...props}
    />
  );
}
