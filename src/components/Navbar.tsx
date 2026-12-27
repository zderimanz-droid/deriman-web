"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ANCHOR_LINKS = [
  { href: "/#resultados", label: "Resultados" },
  { href: "/#simulador", label: "Simulador" },
  { href: "/#entrenos", label: "Entrenos" },
  { href: "/#lab", label: "Lab" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const isMarcas = pathname === "/marcas";

  return (
    <header className="sticky top-0 z-50 bg-bg-base border-b border-border-line">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-14 items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-text-primary hover:text-white transition-colors"
          >
            <span
              className="inline-block h-2.5 w-1 bg-track-blue"
              aria-hidden="true"
            />
            <span className="font-display text-xl font-extrabold tracking-[0.06em] uppercase leading-none">
              DERIMAN SANTOS
            </span>
          </Link>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6"
          >
            {ANCHOR_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="font-mono text-xs uppercase tracking-[0.12em] text-text-muted hover:text-text-primary transition-colors"
              >
                {item.label}
              </Link>
            ))}

            <span
              className="h-3.5 w-px bg-border-line"
              aria-hidden="true"
            />

            <Link
              href="/marcas"
              aria-current={isMarcas ? "page" : undefined}
              className={`font-mono text-xs uppercase tracking-[0.12em] px-2.5 py-1 border transition-colors ${
                isMarcas
                  ? "border-track-blue text-text-primary bg-bg-surface"
                  : "border-border-line text-text-muted hover:border-border-strong hover:text-text-primary"
              }`}
            >
              Marcas
            </Link>
          </nav>

          <Link
            href="/marcas"
            aria-current={isMarcas ? "page" : undefined}
            className={`md:hidden font-mono text-[11px] uppercase tracking-[0.12em] px-2.5 py-1 border transition-colors ${
              isMarcas
                ? "border-track-blue text-text-primary bg-bg-surface"
                : "border-border-line text-text-muted hover:border-border-strong hover:text-text-primary"
            }`}
          >
            Marcas
          </Link>
        </div>
      </div>

      <nav
        aria-label="Secciones principales móvil"
        className="md:hidden border-t border-border-line bg-bg-base"
      >
        <div className="mx-auto max-w-6xl grid grid-cols-4 divide-x divide-border-line">
          {ANCHOR_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="py-2.5 text-center font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted hover:text-text-primary active:bg-bg-surface transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
