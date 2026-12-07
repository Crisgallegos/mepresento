import { ProfessionalCard } from "@/components/profile/ProfessionalCard";
import type { Professional } from "@/types";

export function ResultsList({
  professionals,
}: {
  professionals: Professional[];
}) {
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {professionals.map((professional) => (
        <li key={professional.id}>
          <ProfessionalCard
            professional={professional}
            showExampleBadge
          />
        </li>
      ))}
    </ul>
  );
}

