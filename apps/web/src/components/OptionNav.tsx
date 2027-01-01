import Link from "next/link";
import { CASE_GROUPS, messages, type Locale } from "@huquqi/core";

const ORDER = CASE_GROUPS.flatMap((g) => g.types);
const href = (type: string) => (type === "realestate" ? "/realestate" : `/service/${type}`);
const LABEL = {
  bn: { prev: "আগের", next: "পরের" },
  ar: { prev: "السابق", next: "التالي" },
  en: { prev: "Previous", next: "Next" },
};

/** "Previous" and "Next" links between the option pages, in the same order as the home list. */
export function OptionNav({ type, locale }: { type: string; locale: Locale }) {
  const t = messages[locale];
  const i = ORDER.indexOf(type as (typeof ORDER)[number]);
  if (i < 0) return null;
  const prev = ORDER[(i - 1 + ORDER.length) % ORDER.length];
  const next = ORDER[(i + 1) % ORDER.length];
  const rtl = locale === "ar";
  return (
    <nav className="option-nav" aria-label={t.home.pick}>
      <Link href={href(prev)} className="prev" rel="prev" data-type={prev}>
        <span aria-hidden="true" className="arr">{rtl ? "→" : "←"}</span>
        <span><small>{LABEL[locale].prev}</small><b>{t.caseType[prev]}</b></span>
      </Link>
      <Link href={href(next)} className="next" rel="next" data-type={next}>
        <span><small>{LABEL[locale].next}</small><b>{t.caseType[next]}</b></span>
        <span aria-hidden="true" className="arr">{rtl ? "←" : "→"}</span>
      </Link>
    </nav>
  );
}
