import Link from "next/link";
import { getT } from "@/lib/locale";

export default async function Partners() {
  const { t } = await getT();
  return (
    <div className="wrap stack narrow">
      <h1 className="page-title">{t.info.partners}</h1>
      <p className="muted" style={{ margin: 0 }}>{t.info.partnersLead}</p>
      <ul className="partner-list">
        {t.info.partnerList.map((p) => (
          <li key={p.url} className="card partner">
            <span className="partner-ico" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21z"/></svg>
            </span>
            <div className="stack" style={{ gap: 4 }}>
              <b>{p.name}</b>
              <span className="muted">{p.about}</span>
              <a href={p.url} target="_blank" rel="noopener noreferrer">{p.cta}</a>
            </div>
          </li>
        ))}
      </ul>
      <ul className="info-list">{t.info.partnersBody.map((p) => <li key={p} className="card">{p}</li>)}</ul>
      <div><Link href="/contact" className="btn ghost">{t.info.becomePartner}</Link></div>
    </div>
  );
}
