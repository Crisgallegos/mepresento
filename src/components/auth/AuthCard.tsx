import { Card } from "@/components/ui/Card";

type Props = {
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export function AuthCard({ title, description, children, footer }: Props) {
  return (
    <div className="space-y-5">
      <Card className="p-6 sm:p-8">
        <div className="space-y-2">
          <h1 className="text-balance text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            {description}
          </p>
        </div>

        <div className="mt-6">{children}</div>
      </Card>

      {footer && <div className="text-center text-sm text-slate-600">{footer}</div>}
    </div>
  );
}

