"use client";
import { useState } from "react";
import Link from "next/link";
import { RE_CITIES, RE_DEMAND, RE_TEXT, RE_ZONES, localNum, type Locale, type ReCity } from "@huquqi/core";
import { SAUDI_REGIONS } from "./saudi-regions";

// Where each city's name sits next to its dot, so the names around Makkah don't overlap.
const LABEL: Partial<Record<ReCity["key"], { dx: number; dy: number; anchor: "start" | "end" | "middle" }>> = {
  jeddah: { dx: -10, dy: 10, anchor: "end" },
  makkah: { dx: 11, dy: -6, anchor: "start" },
  taif: { dx: 11, dy: 12, anchor: "start" },
  tabuk: { dx: 0, dy: -12, anchor: "middle" },
  madinah: { dx: -10, dy: 5, anchor: "end" },
};

const photo = (id: string, w: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${Math.round(w * 0.6)}&q=70`;

function money(n: number, l: Locale) {
  const s = n.toLocaleString("en-US");
  return l === "bn" ? s.replace(/\d/g, (d) => localNum(Number(d), l)) : s;
}

/** Saudi map shaded by how much people want to live in each region, with a price card per city. */
export function RealEstateMap({ locale }: { locale: Locale }) {
  const t = RE_TEXT[locale];
  const [sel, setSel] = useState<ReCity["key"]>("riyadh");
  const city = RE_CITIES.find((c) => c.key === sel)!;
  const max = Math.max(...RE_CITIES.map((c) => c.high));

  return (
    <section className="re-map card" aria-labelledby="re-map-title">
      <div>
        <h2 id="re-map-title">{t.mapTitle}</h2>
        <p className="muted" style={{ margin: "4px 0 0" }}>{t.mapLead}</p>
      </div>
      <div className="re-grid">
        <figure className="re-svg">
          <svg viewBox="0 0 600 494" role="img" aria-label={t.mapTitle}>
            {SAUDI_REGIONS.map((r) => (
              <path key={r.id} d={r.d} className={`lvl${RE_DEMAND[r.id] ?? 1}`} />
            ))}
            <g className="re-zones" aria-hidden="true">
              {RE_ZONES.map((z) => (
                <g key={z.key}>
                  <circle cx={z.x} cy={z.y} r={15} className="halo" />
                  <circle cx={z.x} cy={z.y} r={7} className="core" />
                </g>
              ))}
            </g>
            {RE_CITIES.map((c) => {
              const l = LABEL[c.key] ?? { dx: 9, dy: 4, anchor: "start" as const };
              const on = c.key === sel;
              return (
                <g key={c.key} className={`re-city${on ? " on" : ""}`} data-city={c.key}
                  role="button" tabIndex={0} aria-pressed={on} aria-label={t.cities[c.key].name}
                  onClick={() => setSel(c.key)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(c.key); } }}>
                  <circle cx={c.x} cy={c.y} r={on ? 9 : 6} />
                  <circle cx={c.x} cy={c.y} r={11} className="hit" />
                  <text x={c.x + l.dx} y={c.y + l.dy} textAnchor={l.anchor}>{t.cities[c.key].name}</text>
                </g>
              );
            })}
          </svg>
          <figcaption className="re-legend">
            {t.legend.map((x, i) => (
              <span key={x}><i className={`lvl${3 - i}`} />{x}</span>
            ))}
            <span><i className="zone" />{t.zonesLegend}</span>
          </figcaption>
        </figure>

        <article className="re-card" aria-live="polite">
          <img key={city.photo} src={photo(city.photo, 800)} srcSet={`${photo(city.photo, 480)} 480w, ${photo(city.photo, 800)} 800w`} sizes="(max-width: 760px) 100vw, 380px" alt={t.cities[city.key].name} />
          <div className="stack" style={{ gap: 8, padding: "12px 14px 14px" }}>
            <h3>{t.cities[city.key].name}</h3>
            <p className="muted" style={{ margin: 0 }}>{t.cities[city.key].about}</p>
            <dl className="re-price">
              <div><dt>{t.median}</dt><dd className="num"><b>{money(city.median, locale)}</b> {t.sar}</dd></div>
              <div><dt>{t.range}</dt><dd className="num">{money(city.low, locale)} – {money(city.high, locale)} {t.sar}</dd></div>
            </dl>
            <div className="re-bar" aria-hidden="true">
              <i style={{ insetInlineStart: `${(city.low / max) * 100}%`, width: `${((city.high - city.low) / max) * 100}%` }} />
              <b style={{ insetInlineStart: `${(city.median / max) * 100}%` }} />
            </div>
          </div>
        </article>
      </div>

      <ul className="re-chips" aria-label={t.tap}>
        {RE_CITIES.map((c) => (
          <li key={c.key}>
            <button type="button" aria-pressed={c.key === sel} onClick={() => setSel(c.key)}>
              {t.cities[c.key].name}
              <span className="num">{money(c.median, locale)}</span>
            </button>
          </li>
        ))}
      </ul>
      <section className="re-zone-list" aria-labelledby="re-zones">
        <h3 id="re-zones"><i className="zone" aria-hidden="true" />{t.zonesTitle}</h3>
        <p className="muted" style={{ margin: 0 }}>{t.zonesLead}</p>
        <dl>
          {t.zonesList.map((z) => (
            <div key={z.name}><dt>{z.name}</dt><dd>{z.where}</dd></div>
          ))}
        </dl>
        <p className="re-home">{t.zonesHome}</p>
        <a href="https://saudiproperties.rega.gov.sa/zones" target="_blank" rel="noopener noreferrer">{t.zonesLink}</a>
      </section>
      <Link href="/realestate/makkah-madinah" className="re-holy-cta">
        <b>{t.holyCta}</b>
        <span>{t.holyCtaLead}</span>
        <span aria-hidden="true" className="arrow">{locale === "ar" ? "←" : "→"}</span>
      </Link>
      <p className="muted" style={{ fontSize: 13, margin: 0 }}>{t.note}</p>
      <p className="muted" style={{ fontSize: 12, margin: 0 }}>{t.source}</p>
    </section>
  );
}
