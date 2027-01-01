import { CHANNEL, formatDate, isLabourType, labourDeadline, localNum, type CaseType, START_TEXT } from "@huquqi/core";
import { canWorkOn, isVerifiedLawyer, loadCaseFor } from "@/lib/access";
import { getT } from "@/lib/locale";
import { requireUser } from "@/lib/session";
import { who } from "@/lib/who";
import { Stars } from "@/components/Stars";
import { directUploads } from "@/lib/storage";
import { whatsappLink } from "@/lib/whatsapp";
import { RepliedToggle } from "@/components/RepliedToggle";
import { takeCase } from "../actions";
import { MessageForm, NoteForm, ReviewForm, UploadForm } from "./CaseForms";

export default async function CasePage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string; upload?: string }> }) {
  const { id } = await params;
  const { created, upload } = await searchParams;
  const user = await requireUser();
  const { locale, t } = await getT();
  const c = await loadCaseFor(user, id);
  const type = c.type as CaseType;
  const closed = c.stage === "closed";
  const isOwner = c.workerId === user.id;
  const worker = canWorkOn(user, c);
  const canTake = !c.lawyerId && isVerifiedLawyer(user);
  const wa = isOwner ? whatsappLink(t.cases.whatsMsg(c.ref)) : null;
  const deadline = c.exitDate && isLabourType(type) ? labourDeadline(c.exitDate) : null;

  return (
    <div className="wrap stack">
      {created && <p className="okmsg" style={{ margin: 0 }}>{t.cases.created}</p>}
      {isOwner && !created && !c.replied && !closed && <p className="hint" style={{ margin: 0 }}>{t.cases.replyWindow}</p>}
      {wa && (
        <div className={`card whats${created ? " fresh" : ""}`} id="whatsapp">
          <div>
            <b>{t.cases.whatsTitle}</b>
            <p className="muted" style={{ margin: "4px 0 0" }}>{t.cases.whatsLead}</p>
          </div>
          <a className="btn wa" href={wa} target="_blank" rel="noopener noreferrer">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>
            {t.cases.whatsBtn}
          </a>
        </div>
      )}
      {upload === "failed" && <p className="err" role="alert" style={{ margin: 0 }}>{t.cases.uploadFailed}</p>}
      <div className="inline" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="page-title">{t.caseType[type]}</h1>
          <p className="muted num" style={{ margin: 0 }}>{c.ref} · {formatDate(c.createdAt, locale)}</p>
        </div>
        <span className="inline" style={{ gap: 6 }}>
          {!isOwner && c.awaitingReply && <span className="pill new">{t.inbox.newReply}</span>}
          {user.role === "ADMIN" && <RepliedToggle c={c} t={t} locale={locale} admin />}
          <span className={`pill ${closed ? "closed" : ""}`}>{closed ? t.status.closed : t.status.open}</span>
        </span>
      </div>

      <div className="cols">
        <div className="stack">
          <section className="card stack">
            <h2>{t.cases.updates}</h2>
            {c.updates.length === 0 && <p className="muted" style={{ margin: 0 }}>{t.cases.noUpdates}</p>}
            {c.updates.map((u) => (
              <div key={u.id} className={`update ${u.authorId !== c.workerId ? "lawyer" : ""}`}>
                <small>
                  {who(u.author)} · {formatDate(u.createdAt, locale)}
                  {u.stage === "closed" && <> · <b>{t.status.closed}</b></>}
                </small>
                {u.body && <p>{u.body}</p>}
              </div>
            ))}
            {(isOwner || worker) && (
              <MessageForm
                caseId={c.id}
                locale={locale}
                canClose={worker && !closed}
                label={worker ? t.lawyer.update : t.cases.message}
                hint={worker ? t.lawyer.updateHint : undefined}
              />
            )}
          </section>

          <section className="card stack">
            <h2>{t.cases.description}</h2>
            <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{c.description}</p>
            {c.requests && (
              <>
                <h2>{t.cases.requests}</h2>
                <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{c.requests}</p>
              </>
            )}
          </section>

          {(c.contactName || c.contactPhone || c.contactEmail) && (
            <section className="card stack case-contact">
              <h2>{START_TEXT[locale].contact}</h2>
              <dl>
                {c.contactName && <div><dt>{START_TEXT[locale].name}</dt><dd>{c.contactName}</dd></div>}
                {c.nationality && <div><dt>{START_TEXT[locale].nationality}</dt><dd>{c.nationality}</dd></div>}
                {c.contactPhone && <div><dt>{START_TEXT[locale].phone}</dt><dd dir="ltr" className="num">{c.contactPhone}</dd></div>}
                {c.contactEmail && <div><dt>{START_TEXT[locale].email}</dt><dd dir="ltr">{c.contactEmail}</dd></div>}
              </dl>
            </section>
          )}
        </div>

        <div className="stack">
          {canTake && (
            <form action={takeCase.bind(null, c.id)} className="card">
              <button className="btn" style={{ width: "100%" }}>{t.lawyer.take}</button>
            </form>
          )}

          <section className="card stack">
            <dl className="kv">
              <dt>{t.cases.lawyer}</dt>
              <dd>{c.lawyer ? `${who(c.lawyer)}${c.lawyer.lawyerProfile?.firm ? ` · ${c.lawyer.lawyerProfile.firm}` : ""}` : t.cases.noLawyer}</dd>
              <dt>{t.cases.channel}</dt><dd dir="ltr" style={{ textAlign: "start" }}>{CHANNEL[type]}</dd>
              {c.employer && <><dt>{t.cases.employer}</dt><dd>{c.employer}</dd></>}
              {c.bankName && <><dt>{t.cases.bank}</dt><dd>{c.bankName}</dd></>}
              {c.exitDate && <><dt>{t.cases.exitDate}</dt><dd>{formatDate(c.exitDate, locale)}</dd></>}
              {!isOwner && <><dt>{t.admin.email}</dt><dd dir="ltr" style={{ textAlign: "start" }}>{c.worker.email ?? c.worker.phone}</dd></>}
            </dl>
            {deadline && (
              <details className="more">
                <summary>{t.labour.more}</summary>
                <div className={`res ${deadline.expired ? "warn" : "alert"}`} style={{ marginTop: 10 }}>
                  <h3>
                    {t.cases.deadline}: {formatDate(deadline.deadline, locale)}
                    <span className="tag num">{deadline.expired ? t.check.labourLateTitle : t.check.daysLeft(localNum(deadline.daysLeft, locale))}</span>
                  </h3>
                  <p>{deadline.expired ? t.check.labourLateBody : t.check.labourBody(formatDate(deadline.deadline, locale))}</p>
                </div>
              </details>
            )}
          </section>

          {worker && !isOwner && (
            <section className="card stack notes">
              <div>
                <h2>{t.inbox.notes}</h2>
                <p className="hint" style={{ margin: "2px 0 0" }}>{t.inbox.notesHint}</p>
              </div>
              {c.notes.length === 0 && <p className="muted" style={{ margin: 0 }}>{t.inbox.noNotes}</p>}
              {c.notes.map((n) => (
                <div key={n.id} className="note">
                  <small className="muted">{who(n.author)} · {formatDate(n.createdAt, locale)}</small>
                  <p style={{ margin: "2px 0 0", whiteSpace: "pre-wrap" }}>{n.body}</p>
                </div>
              ))}
              <NoteForm caseId={c.id} locale={locale} />
            </section>
          )}

          {isOwner && c.lawyerId && (
            <section className="card stack">
              <h2>{c.review ? t.reviews.yours : t.reviews.write}</h2>
              {c.review && !c.review.approvedAt && <p className="hint" style={{ margin: 0 }}>{t.reviews.pending}</p>}
              <ReviewForm caseId={c.id} locale={locale} initial={c.review ?? undefined} />
            </section>
          )}
          {!isOwner && c.review && (
            <section className="card stack">
              <h2>{t.reviews.title}</h2>
              <Stars value={c.review.rating} label={t.reviews.stars(c.review.rating)} />
              {c.review.comment && <p style={{ margin: 0 }}>{c.review.comment}</p>}
            </section>
          )}

          <section className="card stack">
            <h2>{t.cases.documents}</h2>
            {c.documents.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>{t.cases.noDocs}</p>
            ) : (
              <ul className="list">
                {c.documents.map((d) => (
                  <li key={d.id}>
                    <a className="item" href={`/api/documents/${d.id}`} target="_blank" rel="noopener">
                      <span>{d.filename}</span>
                      <span className="muted num" style={{ fontSize: 13 }}>{d.size >= 1048576 ? `${(d.size / 1048576).toFixed(1)} MB` : `${Math.ceil(d.size / 1024)} KB`}</span>
                    </a>
                    {d.mime.startsWith("audio/") && <audio className="doc-audio" controls preload="none" src={`/api/documents/${d.id}`} />}
                  </li>
                ))}
              </ul>
            )}
            {(isOwner || worker) && <UploadForm caseId={c.id} locale={locale} direct={directUploads()} type={c.type} />}
          </section>
        </div>
      </div>
    </div>
  );
}
