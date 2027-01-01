import { redirect } from "next/navigation";
import { START_TEXT } from "@huquqi/core";
import { getT } from "@/lib/locale";
import { currentUser } from "@/lib/session";
import { directUploads } from "@/lib/storage";
import { StartForm } from "./StartForm";

export async function generateMetadata() {
  const { locale } = await getT();
  return { title: START_TEXT[locale].title };
}

/** "Start your case": one simple form, open to visitors who are not logged in yet. */
export default async function Start() {
  const { locale } = await getT();
  const user = await currentUser();
  if (user?.role === "LAWYER") redirect("/lawyer");
  const s = START_TEXT[locale];
  return (
    <div className="wrap stack" style={{ maxWidth: 760 }}>
      <div>
        <h1 className="page-title">{s.title}</h1>
        <p className="muted" style={{ margin: 0 }}>{s.lead}</p>
      </div>
      <div className="card">
        <StartForm locale={locale} direct={directUploads()} me={user ? { name: user.name ?? "", email: user.email ?? "" } : null} />
      </div>
    </div>
  );
}
