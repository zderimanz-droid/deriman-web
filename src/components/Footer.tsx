import Link from "next/link";
import { athleteData } from "@/lib/athlete";

export function Footer() {
  const { profile } = athleteData;

  return (
    <footer className="border-t border-border-line bg-bg-base mt-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-display text-lg font-extrabold uppercase tracking-[0.04em] text-text-primary">
              {profile.fullName}
            </p>
            <p className="text-xs text-text-secondary">
              {profile.primaryEvent} · {profile.category} · {profile.club}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-text-secondary">
            <a
              href={`mailto:${profile.contactEmail}`}
              className="hover:text-text-primary transition-colors"
            >
              {profile.contactEmail}
            </a>
            {profile.socials.map((social) => (
              <a
                key={social.platform}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="capitalize hover:text-text-primary transition-colors"
              >
                {social.platform} {social.handle}
              </a>
            ))}
            <Link
              href="/colaborar"
              className="font-medium text-text-primary hover:text-track-blue transition-colors"
            >
              Colaborar
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
