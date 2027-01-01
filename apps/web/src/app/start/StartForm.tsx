"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { START_TEXT, localNum, messages, type Locale, TERMS_TEXT } from "@huquqi/core";
import { uploadFiles } from "@/lib/upload-client";
import { createCase } from "@/app/cases/actions";
import { startSendCode, startVerify } from "./actions";

type Me = { name: string; email: string } | null;

/** Picks a recording format the browser supports: webm on Chrome and Android, mp4 on iPhone. */
function recorderType() {
  if (typeof MediaRecorder === "undefined") return "";
  for (const t of ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"]) if (MediaRecorder.isTypeSupported(t)) return t;
  return "";
}

/**
 * Start your case: 1) explain, by writing or by recording your voice, 2) upload files of any kind,
 * 3) name, nationality, mobile and email. A visitor who is not logged in confirms the email with a
 * code right here, so the recording and files are not lost.
 */
export function StartForm({ locale, me, direct }: { locale: Locale; me: Me; direct: boolean }) {
  const s = START_TEXT[locale];
  const t = messages[locale];
  const router = useRouter();
  const [mode, setMode] = useState<"write" | "voice">("write");
  const [rec, setRec] = useState<"idle" | "on" | "done">("idle");
  const [voice, setVoice] = useState<File | null>(null);
  const [voiceUrl, setVoiceUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [code, setCode] = useState<{ email: string; dev?: string } | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => () => { if (voiceUrl) URL.revokeObjectURL(voiceUrl); }, [voiceUrl]);

  async function startRec() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = recorderType();
      const r = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      const parts: Blob[] = [];
      r.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
      r.onstop = () => {
        stream.getTracks().forEach((x) => x.stop());
        const mime = (r.mimeType || type || "audio/webm").split(";")[0];
        const ext = mime.includes("mp4") ? "m4a" : mime.includes("ogg") ? "ogg" : "webm";
        const f = new File(parts, `voice-message.${ext}`, { type: mime });
        setVoice(f);
        setVoiceUrl(URL.createObjectURL(f));
        setRec("done");
      };
      r.start();
      recorder.current = r;
      setRec("on");
    } catch {
      setError(s.noMic);
    }
  }
  function stopRec() { recorder.current?.stop(); }

  function check(fd: FormData): string | null {
    const text = String(fd.get("description") ?? "").trim();
    if (text.length < 5 && !voice) return s.needExplain;
    for (const k of ["contactName", "nationality", "contactPhone", "contactEmail"]) if (!String(fd.get(k) ?? "").trim()) return s.missing;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(fd.get("contactEmail")).trim())) return s.badEmail;
    return null;
  }

  async function send() {
    const fd = new FormData(form.current!);
    const files = fd.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
    if (voice) files.unshift(voice);
    fd.delete("files");
    fd.set("type", "general");
    const text = String(fd.get("description") ?? "").trim();
    fd.set("description", text.length >= 5 ? (voice ? `${text}\n\n${s.voiceNote}` : text) : s.voiceNote);
    const r = await createCase(undefined, fd);
    if (!r?.id) { setPending(false); setError(t.common.required); return; }
    let failed = 0;
    if (files.length) {
      setProgress({ done: 0, total: files.length });
      failed = await uploadFiles(r.id, files, direct, (done) => setProgress({ done, total: files.length }));
    }
    router.push(`/cases/${r.id}?created=1${failed ? "&upload=failed" : ""}`);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (rec === "on") return;
    const fd = new FormData(e.currentTarget);
    const bad = check(fd);
    if (bad) { setError(bad); return; }
    setError(null);
    setPending(true);
    if (me) return send();
    if (!code) {
      const email = String(fd.get("contactEmail")).trim();
      const r = await startSendCode(email);
      setPending(false);
      if (!r.ok) { setError(r.error === "badEmail" ? s.badEmail : r.error === "rate" ? s.rate : t.common.required); return; }
      setCode({ email, dev: r.devCode });
      return;
    }
    const ok = await startVerify(code.email, String(fd.get("code") ?? ""), String(fd.get("contactName") ?? ""));
    if (!ok.ok) { setPending(false); setError(s.badCode); return; }
    return send();
  }

  return (
    <form ref={form} className="box3 start-form" onSubmit={onSubmit} noValidate>
      <div className="f" role="group" aria-labelledby="explain-h">
        <span className="box-title" id="explain-h"><b className="num">{localNum(1, locale)}</b>{s.explain}</span>
        <span className="hint">{s.explainHint}</span>
        <div className="seg" role="tablist">
          {(["write", "voice"] as const).map((m) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} data-mode={m} onClick={() => setMode(m)}>
              {m === "write" ? "✎ " : "🎙 "}{m === "write" ? s.write : s.voice}
            </button>
          ))}
        </div>
        <textarea id="description" name="description" aria-label={s.explain} hidden={mode !== "write"} rows={6} />
        {mode === "voice" && (
          <div className="voice">
            {rec === "on" ? (
              <button type="button" className="btn rec on" onClick={stopRec}>■ {s.stop}</button>
            ) : (
              <button type="button" className="btn rec" onClick={startRec}>● {rec === "done" ? s.again : s.record}</button>
            )}
            {rec === "on" && <span className="rec-live" role="status">{s.recording}</span>}
            {rec === "done" && voiceUrl && (
              <div className="stack" style={{ gap: 4 }}>
                <span className="hint">{s.recorded}</span>
                <audio controls src={voiceUrl} />
              </div>
            )}
          </div>
        )}
      </div>

      <label className="f" htmlFor="files">
        <span className="box-title"><b className="num">{localNum(2, locale)}</b>{s.files}</span>
        <span className="hint">{s.filesHint}</span>
        <input id="files" name="files" type="file" multiple />
      </label>

      <div className="f contact" role="group" aria-labelledby="contact-h">
        <span className="box-title" id="contact-h"><b className="num">{localNum(3, locale)}</b>{s.contact}</span>
        <div className="contact-grid">
          <label>{s.name}<input name="contactName" type="text" autoComplete="name" defaultValue={me?.name ?? ""} required /></label>
          <label>{s.nationality}<input name="nationality" type="text" defaultValue={s.nationalityDefault} required /></label>
          <label>{s.phone}<input name="contactPhone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="+880…" required /></label>
          <label>{s.email}<input name="contactEmail" type="email" autoComplete="email" dir="ltr" defaultValue={me?.email ?? ""} readOnly={!!me || !!code} required /></label>
        </div>
        {!me && <span className="hint">{s.emailHint}</span>}
      </div>

      {code && (
        <div className="f code-box">
          <p className="okmsg" style={{ margin: 0 }}>{s.codeSent(code.email)}</p>
          {code.dev && <p className="hint" style={{ margin: 0 }}><span className="devcode">{s.devCode}: <b className="num" dir="ltr">{code.dev}</b></span></p>}
          <label className="f small" htmlFor="code">{s.code}<input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" dir="ltr" required /></label>
        </div>
      )}

      {error && <p className="err" role="alert">{error}</p>}
      {progress && (
        <p className="hint num" role="status" style={{ margin: 0 }}>
          {t.cases.uploading(localNum(progress.done, locale), localNum(progress.total, locale))}
        </p>
      )}
      <div><button type="submit" className="btn" disabled={pending || rec === "on"}>{pending ? s.sending : code ? s.verify : s.send}</button></div>
      <p className="agree muted"><Link href="/terms">{TERMS_TEXT[locale].agree}</Link></p>
    </form>
  );
}
