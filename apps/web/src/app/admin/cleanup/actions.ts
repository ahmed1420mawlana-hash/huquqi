"use server";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { deleteTestData } from "@/lib/testdata";
import { removeFile } from "@/lib/storage";

export async function removeTestData(fd: FormData) {
  const me = await requireUser(["ADMIN"]);
  if (fd.get("confirm") !== "yes") redirect("/admin/cleanup");
  const ids = (k: string) => fd.getAll(k).map(String);
  const r = await deleteTestData({ users: ids("users"), cases: ids("cases"), reviews: ids("reviews"), media: ids("media"), messages: ids("messages") }, me.id);
  await Promise.all(r.files.map((k) => removeFile(k).catch(() => {})));
  const q = new URLSearchParams({ c: String(r.cases), u: String(r.users), r: String(r.reviews), m: String(r.media), g: String(r.messages), k: String(r.kept) });
  redirect(`/admin/cleanup?${q}`);
}
