import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CASE_GROUPS } from "@huquqi/core";
import { getT } from "@/lib/locale";
import { currentUser } from "@/lib/session";
import { directUploads } from "@/lib/storage";
import { CaseStarter } from "@/components/CaseStarter";
import { CaseIcon } from "@/components/CaseIcon";
import { OptionNav } from "@/components/OptionNav";

type Offered = (typeof CASE_GROUPS)[number]["types"][number];
const OFFERED = CASE_GROUPS.flatMap((g) => g.types) as readonly Offered[];
const isOffered = (v: string): v is Offered => (OFFERED as readonly string[]).includes(v);

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const { t } = await getT();
  return isOffered(type) ? { title: t.caseType[type] } : {};
}

/** Each option on its own full page: what applies, then the boxes to fill in. */
export default async function Service({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  if (type === "realestate") redirect("/realestate");
  if (!isOffered(type)) notFound();
  const { locale, t } = await getT();
  const user = await currentUser();
  if (user?.role === "LAWYER") redirect("/lawyer");
  const group = CASE_GROUPS.find((g) => (g.types as readonly string[]).includes(type))!;
  return (
    <div className="wrap stack service-page" style={{ maxWidth: 820 }}>
      <div className="stack" style={{ gap: 6 }}>
        <Link href="/#start" className="muted" style={{ fontSize: 14 }}>{locale === "ar" ? "→" : "←"} {t.home.groups[group.key]}</Link>
        <h1 className="page-title service-title"><CaseIcon type={type} /><span>{t.caseType[type]}</span></h1>
        <p className="muted" style={{ margin: 0 }}>{t.home.pickLead}</p>
      </div>
      <section className="card" id="start">
        <CaseStarter locale={locale} direct={directUploads()} loggedIn={!!user} only={type} />
      </section>
      <OptionNav type={type} locale={locale} />
    </div>
  );
}
