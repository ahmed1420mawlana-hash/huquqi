import Link from "next/link";
import { getT } from "@/lib/locale";
import { currentUser } from "@/lib/session";
import { Reviews } from "@/components/Reviews";
import { Gallery } from "@/components/Gallery";
import { CaseStarter } from "@/components/CaseStarter";
import { DailyArticle } from "@/components/DailyArticle";
import { HeroFlags } from "@/components/HeroFlags";
import { HeroPhotos } from "@/components/HeroPhotos";
import { directUploads } from "@/lib/storage";
import { visitCount } from "@/lib/visits";
import { localNum } from "@huquqi/core";

export default async function Home() {
  const { locale, t } = await getT();
  const [user, visits] = await Promise.all([currentUser(), visitCount()]);
  const start = user?.role === "LAWYER" ? "/lawyer" : user?.role === "ADMIN" ? "/admin" : "/start";
  return (
    <>
      <div className="hero">
        <HeroPhotos />
        <div className="wrap hero-grid">
          <div className="stack hero-text">
            <div className="eyebrow">{t.home.eyebrow}</div>
            <h1>{t.home.title}</h1>
            <p className="lead">{t.home.lead}</p>
            <div><Link href={start} className="btn">{t.home.cta}</Link></div>
            <div className="visit-count" aria-live="polite">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 5c-5 0-9 4.5-10 7 1 2.5 5 7 10 7s9-4.5 10-7c-1-2.5-5-7-10-7zm0 11.5A4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 0 1 0 9zm0-7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/></svg>
              <span>{t.visits.count}: <b>{localNum(visits, locale)}</b></span>
            </div>
            <HeroFlags label={t.home.flags} />
          </div>
          {user?.role === "LAWYER" ? <div /> : (
            <div className="card stack" id="start">
              <div>
                <h2>{t.home.pick}</h2>
                <p className="muted" style={{ margin: "4px 0 0", fontSize: 14 }}>{t.home.pickLead}</p>
              </div>
              <CaseStarter locale={locale} direct={directUploads()} loggedIn={!!user} />
            </div>
          )}
        </div>
      </div>
      <DailyArticle t={t} locale={locale} />
      <Reviews t={t} locale={locale} />
      <Gallery t={t} locale={locale} admin={user?.role === "ADMIN"} />
    </>
  );
}
