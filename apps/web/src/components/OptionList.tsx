import Link from "next/link";
import { CASE_GROUPS, messages, type Locale } from "@huquqi/core";
import { CaseIcon } from "./CaseIcon";

/** The options in three groups. Each one opens its own full page (/service/<type>, or /realestate). */
export function OptionList({ locale }: { locale: Locale }) {
  const t = messages[locale];
  return (
    <div className="starter-groups">
      {CASE_GROUPS.map((g) => (
        <section key={g.key} className="starter-group" aria-labelledby={`grp-${g.key}`}>
          <h3 id={`grp-${g.key}`}>{t.home.groups[g.key]}</h3>
          <ul className="starter">
            {g.types.map((type) => (
              <li key={type}>
                <Link href={type === "realestate" ? "/realestate" : `/service/${type}`} className="starter-head" data-type={type}>
                  <span className="starter-title"><CaseIcon type={type} /><span>{t.caseType[type]}</span></span>
                  <span aria-hidden="true" className="chev">{locale === "ar" ? "←" : "→"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
