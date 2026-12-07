import { Suspense } from "react";
import { InviteStatus } from "@/components/review/InviteStatus";
import { ReviewForm } from "@/components/review/ReviewForm";
import { Card } from "@/components/ui/Card";
import { getPublicReviewInviteByToken } from "@/lib/data/public-real";
import {
  getDemoReviewInviteTokens,
  getReviewInviteByToken,
} from "@/lib/data/review-invites";

type PageParams = Promise<{ token: string }>;

export function generateStaticParams() {
  return getDemoReviewInviteTokens().map((token) => ({ token }));
}

function InviteSkeleton() {
  return (
    <Card
      aria-busy="true"
      aria-label="Cargando invitación…"
      className="space-y-4 p-6 sm:p-8"
    >
      <div className="mx-auto h-16 w-16 rounded-full bg-slate-200/80" />
      <div className="mx-auto h-6 w-64 max-w-full rounded-lg bg-slate-200/80" />
      <div className="h-32 w-full rounded-xl bg-slate-100" />
    </Card>
  );
}

async function ReviewInviteContent({ params }: { params: PageParams }) {
  const { token } = await params;
  const realInvite = await getPublicReviewInviteByToken(token);
  const invite = realInvite ?? getReviewInviteByToken(token);

  // Tokens revocados o inexistentes comparten exactamente el mismo estado neutro
  // para no revelar si un token existió alguna vez.
  if (!invite || invite.status === "revoked") {
    return <InviteStatus status="invalid" />;
  }

  if (invite.status === "used") {
    return (
      <InviteStatus
        status="used"
        professionalName={invite.professional.fullName}
        isExample={invite.isExample}
      />
    );
  }

  if (invite.status === "expired") {
    return (
      <InviteStatus
        status="expired"
        professionalName={invite.professional.fullName}
        isExample={invite.isExample}
      />
    );
  }

  return <ReviewForm invite={invite} />;
}

export default function OpinarTokenPage({ params }: { params: PageParams }) {
  return (
    <Suspense fallback={<InviteSkeleton />}>
      <ReviewInviteContent params={params} />
    </Suspense>
  );
}

