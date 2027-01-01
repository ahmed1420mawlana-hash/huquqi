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
        <svg className="brand-mark" viewBox="0 0 100 100" aria-hidden="true">
          <path className="palm" d="M50 36C40.6 20 22.4 17 12 33C25.4 27 38.5 29 50 36ZM50 36C47.1 21 37.5 10 25 8C27.9 21 37.5 31 50 36ZM50 36C59.4 20 77.6 17 88 33C74.6 27 61.5 29 50 36ZM50 36C52.9 21 62.5 10 75 8C72.1 21 62.5 31 50 36ZM50 36C43 26 43 14 50 4C57 14 57 26 50 36ZM47.5 33H52.5L55 88H45ZM30 95C32 89 40 87 50 87C60 87 68 89 70 95Z" />
          <path className="strings" d="M14 31.5L4.5 61.5M14 31.5L23.5 61.5M86 31.5L76.5 61.5M86 31.5L95.5 61.5" />
          <path className="pans" d="M1.5 61H26.5A12.5 12.5 0 0 1 1.5 61ZM73.5 61H98.5A12.5 12.5 0 0 1 73.5 61Z" />
        </svg>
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
