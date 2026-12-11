import type { Professional } from "@/types";

export type VCardProfessional = Pick<
  Professional,
  | "slug"
  | "fullName"
  | "headline"
  | "whatsappPhone"
  | "email"
  | "category"
  | "commune"
>;

function escapeVCardText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .trim();
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) {
    return { firstName: parts[0] ?? "", lastName: "" };
  }
  const firstName = parts[0];
  const lastName = parts.slice(1).join(" ");
  return { firstName, lastName };
}

/**
 * Genera una tarjeta vCard 3.0 (.vcf) compatible con iOS (iPhone), Android y escritorio.
 */
export function buildProfessionalVCard(
  professional: VCardProfessional,
  profileUrl: string
): string {
  const { firstName, lastName } = splitName(professional.fullName);
  const digits = professional.whatsappPhone.replace(/\D/g, "");
  const formattedPhone = digits ? `+${digits}` : "";
  const title = professional.headline?.trim() || professional.category.name;

  const lines: string[] = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N;CHARSET=UTF-8:${escapeVCardText(lastName)};${escapeVCardText(firstName)};;;`,
    `FN;CHARSET=UTF-8:${escapeVCardText(professional.fullName)}`,
    `TITLE;CHARSET=UTF-8:${escapeVCardText(title)}`,
    `ORG;CHARSET=UTF-8:${escapeVCardText(`mepresento · ${professional.category.name}`)}`,
  ];

  if (formattedPhone) {
    lines.push(`TEL;TYPE=CELL,VOICE:${formattedPhone}`);
  }

  if (professional.email?.trim()) {
    lines.push(`EMAIL;TYPE=INTERNET:${escapeVCardText(professional.email)}`);
  }

  lines.push(
    `ADR;TYPE=WORK;CHARSET=UTF-8:;;;${escapeVCardText(professional.commune.name)};${escapeVCardText(professional.commune.region)};;Chile`
  );

  if (profileUrl) {
    lines.push(`URL:${profileUrl}`);
    lines.push(
      `NOTE;CHARSET=UTF-8:${escapeVCardText(`Perfil profesional en mepresento: ${profileUrl}`)}`
    );
  }

  lines.push("END:VCARD");

  return `${lines.join("\r\n")}\r\n`;
}
