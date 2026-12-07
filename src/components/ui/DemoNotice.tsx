import { Info } from "lucide-react";
import {
  DEMO_NOTICE_DEFAULT_DESCRIPTION,
  DEMO_NOTICE_TITLE,
  IS_DEMO_MODE,
} from "@/lib/config/demo";
import { cn } from "@/lib/utils/cn";

type Props = {
  title?: string;
  description?: string;
  className?: string;
};

export function DemoNotice({
  title = DEMO_NOTICE_TITLE,
  description = DEMO_NOTICE_DEFAULT_DESCRIPTION,
  className,
}: Props) {
  if (!IS_DEMO_MODE) return null;

  return (
    <div
      role="note"
      className={cn(
        "flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-950",
        className
      )}
    >
      <Info
        size={18}
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-amber-700"
      />
      <div className="min-w-0 space-y-0.5">
        <p className="font-semibold">{title}</p>
        <p className="leading-relaxed text-amber-900">{description}</p>
      </div>
    </div>
  );
}

