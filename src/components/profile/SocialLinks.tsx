import { ExternalLink, Globe } from "lucide-react";
import type { SocialLink, SocialPlatform } from "@/types";

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  if (platform === "instagram") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="5"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
      </svg>
    );
  }

  if (platform === "facebook") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M14 8H16V4.5H13.5C10.9 4.5 9.5 6.1 9.5 8.8V11H7V14.5H9.5V20H13V14.5H15.6L16.1 11H13V9C13 8.3 13.3 8 14 8Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (platform === "linkedin") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="3.5"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M8 10.5V16.5M8 7.5V7.6M12 16.5V13C12 11.7 12.8 10.8 14.1 10.8C15.3 10.8 16 11.6 16 13V16.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return <Globe size={18} aria-hidden="true" />;
}

export function SocialLinks({ links }: { links?: SocialLink[] }) {
  if (!links || links.length === 0) return null;

  return (
    <div className="space-y-2.5">
      <h3 className="text-sm font-semibold text-brand-950">Redes y enlaces</h3>
      <ul className="space-y-2">
        {links.map((link) => (
          <li key={`${link.platform}-${link.handle}`}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 touch-manipulation items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-sm transition-colors hover:border-brand-300 hover:bg-brand-50/40 motion-reduce:transition-none"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className="shrink-0 text-brand-700">
                  <SocialIcon platform={link.platform} />
                </span>
                <span className="min-w-0">
                  <span className="block font-medium text-brand-950">
                    {link.label}
                  </span>
                  <span
                    translate="no"
                    className="block truncate text-sm text-slate-500"
                  >
                    {link.handle}
                  </span>
                </span>
              </span>
              <ExternalLink
                size={15}
                aria-hidden="true"
                className="shrink-0 text-slate-400"
              />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

