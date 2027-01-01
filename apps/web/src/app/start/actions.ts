"use server";
import { censor, normaliseEmail } from "@huquqi/core";
import { db } from "@/lib/db";
import { getLocale } from "@/lib/locale";
import { issueOtp, verifyOtp } from "@/lib/otp";
import { createSession } from "@/lib/session";

const adminEmails = () => (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

/**
 * Email check inside the "start your case" form, so a visitor who is not logged in keeps their
 * recording and files on the page while they confirm the code.
 */
export async function startSendCode(rawEmail: string): Promise<{ ok: true; devCode?: string } | { ok: false; error: "badEmail" | "rate" | "send" }> {
  const email = normaliseEmail(rawEmail);
  if (!email) return { ok: false, error: "badEmail" };
  const r = await issueOtp({ email }, await getLocale());
  return r.ok ? { ok: true, devCode: r.devCode } : { ok: false, error: r.reason };
}

export async function startVerify(rawEmail: string, code: string, rawName: string): Promise<{ ok: boolean }> {
  const email = normaliseEmail(rawEmail);
  if (!email || !(await verifyOtp({ email }, code))) return { ok: false };
  const name = censor(rawName.trim().slice(0, 80)) || null;
  const user = await db.user.upsert({
    where: { email },
    update: name ? { name } : {},
    create: { email, name, locale: await getLocale(), role: adminEmails().includes(email) ? "ADMIN" : "WORKER" },
  });
  // Lawyers answer cases; they do not open them.
  if (user.role === "LAWYER") return { ok: false };
  await createSession(user.id);
  return { ok: true };
}
