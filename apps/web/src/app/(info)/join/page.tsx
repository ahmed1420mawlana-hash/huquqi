import Link from "next/link";
import { db } from "@/lib/db";
import { getT } from "@/lib/locale";
import { currentUser } from "@/lib/session";
import { LawyerApplyForm } from "@/components/LawyerApplyForm";

/** One join page: lawyers and service providers pick their kind, then apply. */
export default async function Join({ searchParams }: { searchParams: Promise<{ as?: string }> }) {
  const { as } = await searchParams;
  const kind = as === "provider" ? "provider" : "lawyer";
  const { locale, t } = await getT();
  const user = await currentUser();
  const last = user ? await db.lawyerApplication.findFirst({ where: { userId: user.id, kind }, orderBy: { createdAt: "desc" } }) : null;
  const status = last && (last.status === "pending" ? t.staff.pendingLabel : last.status === "approved" ? t.staff.approved : t.staff.rejected);
  const here = kind === "provider" ? "/join?as=provider" : "/join";
  const body = kind === "provider" ? t.info.joinProviderBody : t.info.joinLawyerBody;
  return (
    <div className="wrap stack narrow">
      <h1 className="page-title">{t.info.join}</h1>
      <p className="muted" style={{ margin: 0 }}>{t.info.joinLead}</p>
      <div className="join-pick" role="tablist">
        <Link href="/join" role="tab" aria-selected={kind === "lawyer"} className={kind === "lawyer" ? "on" : ""}>{t.info.joinLawyer}</Link>
        <Link href="/join?as=provider" role="tab" aria-selected={kind === "provider"} className={kind === "provider" ? "on" : ""}>{t.info.joinProvider}</Link>
      </div>
      {body.map((p) => <p key={p} style={{ margin: 0 }}>{p}</p>)}
      {!user ? (
        <div><Link href={`/login?next=${encodeURIComponent(here)}`} className="btn">{t.staff.applyLogin}</Link></div>
      ) : kind === "lawyer" && user.role === "LAWYER" ? (
        <p className="okmsg" style={{ margin: 0 }}>{t.staff.alreadyLawyer}</p>
      ) : (
        <>
          {last && <p className="okmsg" style={{ margin: 0 }}>{t.staff.applyStatus}: <b>{status}</b></p>}
          {last?.status !== "approved" && <LawyerApplyForm key={kind} locale={locale} name={user.name ?? ""} kind={kind} />}
        </>
      )}
    </div>
  );
}
