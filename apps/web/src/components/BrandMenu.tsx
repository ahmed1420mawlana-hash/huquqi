"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Labels come from the server, so the translations are not sent to the browser.
export type MenuGroup = { title: string; links: { href: string; label: string }[] };

/** Clicking the platform name opens a panel with the site's information pages. */
export function BrandMenu({ brand, label, groups }: { brand: string; label: string; groups: MenuGroup[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);

  return (
    <div className="brand-menu" ref={ref}>
      <button type="button" className="brand" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen((o) => !o)}>
        <span className="mark" aria-hidden="true" lang="ar" style={{ fontFamily: "var(--f-ar)" }}>أ</span>
        <span>{brand}</span>
        <span className="caret" aria-hidden="true">▾</span>
      </button>
      {open && (
        <nav id="site-menu" className="site-menu" aria-label={label}>
          {groups.map((g, i) => (
            <ul key={i} aria-label={g.title}>
              {g.links.length > 1 && <li className="menu-head" aria-hidden="true">{g.title}</li>}
              {g.links.map((l) => (
                <li key={l.href}><Link href={l.href} onClick={() => setOpen(false)} aria-current={pathname === l.href ? "page" : undefined}>{l.label}</Link></li>
              ))}
            </ul>
          ))}
        </nav>
      )}
    </div>
  );
}
