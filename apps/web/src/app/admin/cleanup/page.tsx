import { CLEANUP_TEXT, localNum, messages } from "@huquqi/core";
import { getT } from "@/lib/locale";
import { requireUser } from "@/lib/session";
import { findTestData } from "@/lib/testdata";
import { AdminNav } from "@/components/AdminNav";
import { removeTestData } from "./actions";

const short = (s: string | null | undefined, n = 90) => (s ? (s.length > n ? s.slice(0, n) + "…" : s) : "—");

export default async function Cleanup({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireUser(["ADMIN"]);
  const { locale, t } = await getT();
  const x = CLEANUP_TEXT[locale];
  const q = await searchParams;
  const d = await findTestData();
  const total = d.users.length + d.cases.length + d.reviews.length + d.media.length + d.messages.length;
  const n = (v: string | undefined) => localNum(Number(v ?? 0), locale);
  const group = (key: string, title: string, rows: { id: string; label: string }[]) =>
    rows.length === 0 ? null : (
      <fieldset className="clean-group" key={key}>
        <legend>{title} <span className="pill num">{localNum(rows.length, locale)}</span></legend>
        {rows.map((r) => (
          <label key={r.id} className="clean-row">
            <input type="checkbox" name={key} value={r.id} defaultChecked />
            <span>{r.label}</span>
          </label>
        ))}
      </fieldset>
    );
  return (
    <div className="wrap stack">
      <AdminNav active="cleanup" t={t} locale={locale} />
      <h1 className="page-title">{x.title}</h1>
      {q.c !== undefined && (
        <p className="okmsg" role="status">
          {x.done}: {x.cases} {n(q.c)} · {x.users} {n(q.u)} · {x.reviews} {n(q.r)} · {x.media} {n(q.m)} · {x.messages} {n(q.g)}
          {Number(q.k ?? 0) > 0 && <><br />{x.kept}</>}
        </p>
      )}
      <p className="muted" style={{ margin: 0 }}>{x.lead}</p>
      {total === 0 ? <p className="card">{x.none}</p> : (
        <form action={removeTestData} className="card stack">
          {group("cases", x.cases, d.cases.map((c) => ({ id: c.id, label: `${c.ref} · ${messages[locale].caseType[c.type as keyof typeof messages.bn.caseType] ?? c.type} · ${short(c.description)}` })))}
          {group("users", x.users, d.users.map((u) => ({ id: u.id, label: `${u.name ?? "—"} · ${u.email ?? u.phone ?? ""} · ${u.role}` })))}
          {group("reviews", x.reviews, d.reviews.map((r) => ({ id: r.id, label: `${"★".repeat(r.rating)} ${short(r.comment)}` })))}
          {group("media", x.media, d.media.map((m) => ({ id: m.id, label: `${m.kind} · ${short(m.caption)}` })))}
          {group("messages", x.messages, d.messages.map((m) => ({ id: m.id, label: `${m.name} · ${m.email} · ${short(m.body)}` })))}
          <label className="clean-row confirm"><input type="checkbox" name="confirm" value="yes" required /> <b>{x.confirm}</b></label>
          <div><button className="btn danger">{x.go}</button></div>
        </form>
      )}
    </div>
  );
}
