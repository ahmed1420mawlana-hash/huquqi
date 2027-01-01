import { TERMS_TEXT } from "@huquqi/core";
import { getT } from "@/lib/locale";

export async function generateMetadata() {
  const { locale } = await getT();
  return { title: TERMS_TEXT[locale].title };
}

export default async function Terms() {
  const { locale } = await getT();
  const x = TERMS_TEXT[locale];
  return (
    <div className="wrap stack narrow terms">
      <div>
        <h1 className="page-title">{x.title}</h1>
        <p className="muted" style={{ margin: "4px 0 0" }}>{x.updated}</p>
      </div>
      {x.sections.map((s) => (
        <section key={s.h} className="stack" style={{ gap: 6 }}>
          <h2>{s.h}</h2>
          {s.p.length === 1 ? <p style={{ margin: 0 }}>{s.p[0]}</p> : <ul>{s.p.map((p) => <li key={p}>{p}</li>)}</ul>}
        </section>
      ))}
    </div>
  );
}
