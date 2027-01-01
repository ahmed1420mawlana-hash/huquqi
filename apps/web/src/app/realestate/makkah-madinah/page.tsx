import Link from "next/link";
import { HOLY_CITIES, HOLY_PHOTOS, HOLY_TEXT, RE_TEXT, localNum, type Locale } from "@huquqi/core";
import { getT } from "@/lib/locale";
import { HolyCityMap } from "@/components/HolyCityMap";

export async function generateMetadata() {
  const { locale } = await getT();
  return { title: HOLY_TEXT[locale].title };
}

const money = (n: number, l: Locale) => {
  const s = n.toLocaleString("en-US");
  return l === "bn" ? s.replace(/\d/g, (d) => localNum(Number(d), l)) : s;
};

/** Full page for owning in Makkah and Madinah: who may own, zones, prices, contacts, virtues, old photos. */
export default async function HolyCities() {
  const { locale, t } = await getT();
  const h = HOLY_TEXT[locale];
  const arrow = locale === "ar" ? "→" : "←";
  return (
    <div className="wrap stack re-page holy-page">
      <div className="stack" style={{ gap: 6 }}>
        <Link href="/realestate" className="muted" style={{ fontSize: 14 }}>{arrow} {h.back}</Link>
        <h1 className="page-title">{h.title}</h1>
        <p className="muted" style={{ margin: 0 }}>{h.lead}</p>
      </div>

      <section className="card stack" aria-labelledby="who">
        <h2 id="who">{h.whoTitle}</h2>
        <ul className="holy-who">
          {h.who.map((w) => (
            <li key={w.h} className={w.ok ? "ok" : "no"}>
              <span aria-hidden="true" className="mark">{w.ok ? "✓" : "✕"}</span>
              <div><b>{w.h}</b><p>{w.p}</p></div>
            </li>
          ))}
        </ul>
      </section>

      {HOLY_CITIES.map((c) => (
        <section key={c.key} className="card stack holy-city" aria-labelledby={`city-${c.key}`} data-city={c.key}>
          <h2 id={`city-${c.key}`}>{h.city[c.key]}</h2>
          <div className="holy-grid">
            <div className="stack" style={{ gap: 8 }}>
              <HolyCityMap center={c.center} radius={c.radius} zoom={c.zoom} label={`${h.zonesTitle} · ${h.city[c.key]}`} />
              <p className="muted" style={{ fontSize: 13, margin: 0 }}>{h.mapNote}</p>
            </div>
            <div className="stack" style={{ gap: 12 }}>
              <div className="re-zone-list">
                <h3><i className="zone" aria-hidden="true" />{h.zonesTitle}</h3>
                <p className="muted" style={{ margin: 0 }}>{h.zonesLead}</p>
                <ul className="holy-zones">
                  {c.zones[locale].map((z) => <li key={z}>{z}</li>)}
                </ul>
                <a href="https://saudiproperties.rega.gov.sa/zones" target="_blank" rel="noopener noreferrer">{h.officialMap}</a>
              </div>
              <div>
                <h3 style={{ fontSize: 17, margin: "0 0 8px" }}>{h.pricesTitle}</h3>
                <dl className="re-price holy-price">
                  <div><dt>{h.flat}</dt><dd className="num">{c.flat ? <><b>{money(c.flat, locale)}</b> {h.sar}</> : <span className="muted">{h.noFlat}</span>}</dd></div>
                  <div><dt>{h.median}</dt><dd className="num"><b>{money(c.median, locale)}</b> {h.sar}</dd></div>
                  <div><dt>{h.highest}: {h.highestWhere[c.key]}</dt><dd className="num">{money(c.high, locale)} {h.sar}</dd></div>
                  <div><dt>{h.lowest}</dt><dd className="num">{money(c.low, locale)} {h.sar}</dd></div>
                </dl>
              </div>
            </div>
          </div>
        </section>
      ))}
      <p className="muted" style={{ fontSize: 13, margin: 0 }}>{h.priceNote}</p>

      <section className="card stack" aria-labelledby="contacts">
        <div>
          <h2 id="contacts">{h.contactTitle}</h2>
          <p className="muted" style={{ margin: "4px 0 0" }}>{h.contactLead}</p>
        </div>
        <ul className="holy-contacts">
          {h.contacts.map((x) => <li key={x.name}><b>{x.name}</b><span>{x.about}</span></li>)}
        </ul>
      </section>

      <section className="card stack holy-virtues" aria-labelledby="virtues">
        <h2 id="virtues">{h.virtuesTitle}</h2>
        {(["makkah", "madinah"] as const).map((city) => (
          <section key={city}>
            <h3>{t.check[city]}</h3>
            {t.check.holy.filter((x) => x.city === city).map((x) => (
              <figure key={x.text}>
                <blockquote lang="ar" dir="rtl">{x.text}</blockquote>
                <figcaption>{x.ref}</figcaption>
                {x.audio && (
                  <div className="recite">
                    <span>{t.check.listen}</span>
                    <audio controls preload="none" src={x.audio} />
                  </div>
                )}
                <p>{x.note}</p>
              </figure>
            ))}
          </section>
        ))}
        <p className="muted" style={{ fontSize: 12.5, margin: 0 }}>{t.check.source}</p>
      </section>

      <div className="stack" style={{ gap: 8 }}>
        <Link href="/realestate#start" className="btn" style={{ justifySelf: "start" }}>{RE_TEXT[locale].startTitle}</Link>
      </div>

      <section className="stack holy-old" aria-labelledby="old">
        <div>
          <h2 id="old">{h.oldTitle}</h2>
          <p className="muted" style={{ margin: "4px 0 0" }}>{h.oldLead}</p>
        </div>
        <ul className="holy-photos">
          {HOLY_PHOTOS.map((p, i) => (
            <li key={p.src}>
              <figure>
                <img src={p.src} alt={h.photo[i]} loading="lazy" />
                <figcaption>
                  <b>{h.photo[i]}</b>
                  <a href={p.page} target="_blank" rel="noopener noreferrer">{p.credit}</a>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
