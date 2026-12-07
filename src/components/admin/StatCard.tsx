import Link from "next/link";
import { Card } from "@/components/ui/Card";

type Props = {
  label: string;
  value: string | number;
  helper?: string;
  href?: string;
  highlight?: "default" | "warning";
};

export function StatCard({
  label,
  value,
  helper,
  href,
  highlight = "default",
}: Props) {
  const content = (
    <Card
      className={
        highlight === "warning"
          ? "h-full border-amber-200 bg-amber-50/40 p-4 transition-colors hover:border-amber-300 motion-reduce:transition-none"
          : "h-full p-4 transition-colors hover:border-brand-200 motion-reduce:transition-none"
      }
    >
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-brand-950">
        {value}
      </p>
      {helper && <p className="mt-1 text-xs text-slate-600">{helper}</p>}
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {content}
      </Link>
    );
  }

  return content;
}

