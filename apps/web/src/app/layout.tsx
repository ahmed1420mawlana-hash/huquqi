import type { Metadata } from "next";
import Link from "next/link";
import { BrandMenu, type MenuGroup } from "@/components/BrandMenu";
import { VisitBeacon } from "@/components/VisitBeacon";
import { dir, LOCALES, TERMS_TEXT } from "@huquqi/core";
import { getT } from "@/lib/locale";
import { currentUser } from "@/lib/session";
import { logout, setLocale } from "./actions";
import "./globals.css";

export const metadata: Metadata = {
  title: "প্রবাসী আমানত · أمانة المغترب · Probashi Amanot",
  description: "Your cases and money in Saudi Arabia, followed wherever you are, with a licensed Saudi lawyer.",
};

const LANG_LABEL = { bn: "বাংলা", ar: "العربية", en: "English" } as const;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, t } = await getT();
  const menu: MenuGroup[] = [
    [
      { href: "/", label: t.nav.home },
      { href: "/about", label: t.info.about },
      { href: "/how", label: t.info.how },
      { href: "/partners", label: t.info.partners },
    ],
    [
      { href: "/faq", label: t.info.faq },
      { href: "/contact", label: t.info.contact },
      { href: "/feedback", label: t.info.feedback },
      { href: "/privacy", label: t.info.privacy },
      { href: "/terms", label: TERMS_TEXT[locale].title },
    ],
    [{ href: "/join", label: t.info.join }],
  ].map((links, i) => ({ title: t.info.menuGroups[i], links }));
  const user = await currentUser();
  return (
    <html lang={locale} dir={dir(locale)}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Manrope:wght@400;500;700;800&display=swap"
        />
      </head>
      <body>
        <header className="top">
          <div className="wrap">
            <BrandMenu brand={t.brand} label={t.info.menu} groups={menu} />
            <nav className="nav" aria-label="Main">
              {user?.role === "WORKER" && <Link href="/cases">{t.nav.myCases}</Link>}
              {user?.role === "LAWYER" && <Link href="/lawyer">{t.nav.lawyer}</Link>}
              {(user?.role === "LAWYER" || user?.role === "ADMIN") && <Link href="/inbox">{t.inbox.title}</Link>}
              {user?.role === "ADMIN" && (
                <>
                  <Link href="/lawyer">{t.nav.lawyer}</Link>
                  <Link href="/admin">{t.nav.admin}</Link>
                </>
              )}
              {user ? (
                <form action={logout}>
                  <button type="submit">{t.nav.logout}</button>
                </form>
              ) : (
                <Link href="/login">{t.nav.login}</Link>
              )}
              <form action={setLocale} className="langs" aria-label="Language">
                {LOCALES.map((l) => (
                  <button key={l} type="submit" name="locale" value={l} className={l} aria-pressed={l === locale}>
                    {LANG_LABEL[l]}
                  </button>
                ))}
              </form>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <VisitBeacon />
      </body>
    </html>
  );
}
