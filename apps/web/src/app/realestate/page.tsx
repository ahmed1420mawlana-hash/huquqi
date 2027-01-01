import Link from "next/link";
import { RE_TEXT } from "@huquqi/core";
import { getT } from "@/lib/locale";
import { currentUser } from "@/lib/session";
import { directUploads } from "@/lib/storage";
import { CaseStarter } from "@/components/CaseStarter";
import { RealEstateMap } from "@/components/RealEstateMap";
import { OptionNav } from "@/components/OptionNav";

export async function generateMetadata() {
  const { locale } = await getT();
  return { title: RE_TEXT[locale].title };
}

/** The full page behind the "owning property" option: map, prices, rules, then the request form. */
export default async function RealEstate() {
  const { locale } = await getT();
  const user = await currentUser();
  const t = RE_TEXT[locale];
  return (
    <div className="wrap stack re-page">
      <div className="stack" style={{ gap: 6 }}>
        <Link href="/#start" className="muted" style={{ fontSize: 14 }}>{locale === "ar" ? "→" : "←"} {t.back}</Link>
        <h1 className="page-title">{t.title}</h1>
        <p className="muted" style={{ margin: 0 }}>{t.lead}</p>
      </div>
      <RealEstateMap locale={locale} />
      {user?.role !== "LAWYER" && (
        <section className="card stack" id="start" aria-labelledby="re-start">
          <div>
            <h2 id="re-start">{t.startTitle}</h2>
            <p className="muted" style={{ margin: "4px 0 0", fontSize: 14 }}>{t.startLead}</p>
          </div>
          <CaseStarter locale={locale} direct={directUploads()} loggedIn={!!user} only="realestate" />
        </section>
      )}
      <OptionNav type="realestate" locale={locale} />
    </div>
  );
}
