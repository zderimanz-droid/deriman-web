import Link from "next/link";
import { athleteData } from "@/lib/athlete";

export function Footer() {
  const { profile } = athleteData;

  return (
    <footer className="border-t border-border-line bg-bg-base">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-display text-base font-bold uppercase tracking-[0.08em] text-text-primary">
              {profile.fullName}
            </p>
            <p className="font-mono text-xs text-text-muted">
              {profile.primaryEvent} · {profile.category} · {profile.club}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-text-muted">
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
                className="uppercase tracking-[0.08em] hover:text-text-primary transition-colors"
              >
                {social.platform} {social.handle}
              </a>
            ))}
            <Link
              href="/marcas"
              className="uppercase tracking-[0.08em] text-text-secondary hover:text-text-primary transition-colors"
            >
              Media Kit
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
