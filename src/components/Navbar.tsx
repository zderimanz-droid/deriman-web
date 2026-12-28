"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Inicio", icon: "home" },
  { href: "/ritmos", label: "Ritmos", icon: "pace" },
  { href: "/resultados", label: "Resultados", icon: "results" },
  { href: "/entrenos", label: "Entrenos", icon: "workouts" },
] as const;

type NavIconName = (typeof NAV_ITEMS)[number]["icon"];

function NavIcon({ name, active }: { name: NavIconName; active: boolean }) {
  const stroke = active ? "#1E5EFF" : "currentColor";

  if (name === "home") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 10.5L12 4l8 6.5" />
        <path d="M6.5 9.5V20h11V9.5" />
      </svg>
    );
  }

  if (name === "pace") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4.5 16.5a8 8 0 1 1 15 0" />
        <path d="M12 14l4-4" />
        <circle cx="12" cy="14" r="1.4" fill={stroke} stroke="none" />
        <path d="M7 18.5h10" />
      </svg>
    );
  }

  if (name === "results") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="13" r="7.5" />
        <path d="M12 9.5V13l2.5 1.8" />
        <path d="M9.5 3h5" />
      </svg>
    );
  }

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 13h4l2.5-6 4 12 2.5-6H21" />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const isColaborar = pathname === "/colaborar";

  return (
    <>
      <header className="sticky top-0 z-40 bg-bg-base/90 backdrop-blur-md border-b border-border-line">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex h-15 items-center justify-between gap-4">
            <Link
              href="/"
              className="font-display text-2xl font-extrabold tracking-[0.04em] uppercase text-text-primary hover:opacity-80 transition-opacity"
            >
              DERIMAN
            </Link>

            <nav
              aria-label="Navegación principal"
              className="hidden md:flex items-center gap-1"
            >
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${
                      active
                        ? "bg-white text-track-blue border border-border-line"
                        : "text-text-secondary hover:text-text-primary hover:bg-bg-subtle"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <Link
              href="/colaborar"
              aria-current={isColaborar ? "page" : undefined}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium tracking-[0.02em] whitespace-nowrap shrink-0 border transition-colors ${
                isColaborar
                  ? "bg-track-blue text-white border-track-blue"
                  : "bg-white text-text-primary border-border-line hover:border-border-strong"
              }`}
            >
              Colaborar
            </Link>
          </div>
        </div>
      </header>

      {/* Barra flotante inferior móvil tipo App */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/90 backdrop-blur-md border-t border-border-line shadow-[0_-4px_20px_rgba(11,13,16,0.05)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto max-w-md grid grid-cols-4 px-2 pt-1.5 pb-2">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors ${
                  active
                    ? "text-track-blue font-semibold"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                <NavIcon name={item.icon} active={active} />
                <span className="text-[11px] leading-none">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
