"use client";
import { useActionState } from "react";
import { messages, type Locale } from "@huquqi/core";
import { addFacebookVideo, type LinkState } from "./media-actions";

export function FacebookVideoForm({ locale }: { locale: Locale }) {
  const t = messages[locale];
  const [state, action, pending] = useActionState<LinkState, FormData>(addFacebookVideo, undefined);
  return (
    <form action={action} className="stack" id="fb-video" style={{ gap: 10 }}>
      <label className="f" htmlFor="fb-link">{t.gallery.fbLink}
        <input id="fb-link" name="link" type="url" dir="ltr" placeholder="https://www.facebook.com/…" required />
      </label>
      <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>{t.gallery.fbHint}</p>
      <label className="f" htmlFor="fb-caption">{t.gallery.caption}<input id="fb-caption" name="caption" type="text" maxLength={200} /></label>
      {state?.error && <p className="err" role="alert">{t.gallery.fbBad}</p>}
      {state?.ok && <p className="okmsg" role="status">{t.gallery.done}</p>}
      <div><button className="btn" disabled={pending}>{t.gallery.fbSave}</button></div>
    </form>
  );
}
