import type { Prisma } from "@prisma/client";
import { db } from "./db";

/** Words that mark something as a trial entry, in English, Arabic and Bengali. */
const WORDS = ["test", "demo", "تجربة", "تجريب", "اختبار", "পরীক্ষা", "টেস্ট", "ডেমো"];
const TEST_DOMAINS = [".test", "@example.com", "@example.org"];

const textHas = (field: string): Prisma.CaseWhereInput[] =>
  WORDS.map((w) => ({ [field]: { contains: w, mode: "insensitive" } }) as Prisma.CaseWhereInput);

/**
 * Finds what looks like trial data: accounts with test addresses, cases and reviews written
 * while trying the site, gallery items and messages marked "test" or "demo". Admins are never
 * included. Nothing is deleted here; the admin sees the list and picks what goes.
 */
export async function findTestData() {
  const users = await db.user.findMany({
    where: {
      role: { not: "ADMIN" },
      OR: [
        ...TEST_DOMAINS.map((d) => ({ email: { endsWith: d, mode: "insensitive" as const } })),
        ...WORDS.map((w) => ({ name: { contains: w, mode: "insensitive" as const } })),
      ],
    },
    select: { id: true, email: true, phone: true, name: true, role: true },
    orderBy: { createdAt: "desc" },
  });
  const userIds = users.map((u) => u.id);
  const [cases, reviews, media, messages] = await Promise.all([
    db.case.findMany({
      where: { OR: [{ workerId: { in: userIds } }, { ref: { startsWith: "HQ-DEMO" } }, ...textHas("description"), ...textHas("requests")] },
      select: { id: true, ref: true, type: true, description: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    }),
    db.review.findMany({
      where: {
        OR: [
          { authorId: { in: userIds } }, { lawyerId: { in: userIds } },
          ...WORDS.map((w) => ({ comment: { contains: w, mode: "insensitive" as const } })),
        ],
      },
      select: { id: true, rating: true, comment: true, caseId: true },
    }),
    db.mediaItem.findMany({
      where: { OR: WORDS.map((w) => ({ caption: { contains: w, mode: "insensitive" as const } })) },
      select: { id: true, kind: true, caption: true, storageKey: true },
    }),
    db.contactMessage.findMany({
      where: {
        OR: [
          ...TEST_DOMAINS.map((d) => ({ email: { endsWith: d, mode: "insensitive" as const } })),
          ...WORDS.map((w) => ({ body: { contains: w, mode: "insensitive" as const } })),
        ],
      },
      select: { id: true, name: true, email: true, body: true },
    }),
  ]);
  return { users, cases, reviews, media, messages };
}

export type TestData = Awaited<ReturnType<typeof findTestData>>;

/**
 * Deletes the picked items. Only ids that findTestData still reports are deleted, so a forged
 * form cannot remove real data. Returns the storage keys of files that should be removed too.
 */
export async function deleteTestData(picked: { users: string[]; cases: string[]; reviews: string[]; media: string[]; messages: string[] }, keepUserId: string) {
  const found = await findTestData();
  const only = (ids: string[], rows: { id: string }[]) => ids.filter((id) => rows.some((r) => r.id === id));
  const users = only(picked.users, found.users).filter((id) => id !== keepUserId);
  const cases = only(picked.cases, found.cases);
  const reviews = only(picked.reviews, found.reviews);
  const media = only(picked.media, found.media);
  const messages = only(picked.messages, found.messages);

  // A user can only go once nothing of theirs is left on a case that stays.
  const caseSet = new Set(cases);
  const blocked = new Set<string>();
  if (users.length) {
    const leftover = await db.case.findMany({ where: { workerId: { in: users }, id: { notIn: cases } }, select: { workerId: true } });
    leftover.forEach((c) => blocked.add(c.workerId));
  }
  const goUsers = users.filter((id) => !blocked.has(id));

  const docs = await db.document.findMany({
    where: { OR: [{ caseId: { in: [...caseSet] } }, { uploaderId: { in: goUsers } }] },
    select: { storageKey: true },
  });
  const mediaKeys = found.media.filter((m) => media.includes(m.id)).map((m) => m.storageKey).filter((k) => k && !k.startsWith("facebook:"));

  const result = await db.$transaction(async (tx) => {
    const r = await tx.review.deleteMany({ where: { OR: [{ id: { in: reviews } }, { caseId: { in: cases } }, { authorId: { in: goUsers } }, { lawyerId: { in: goUsers } }] } });
    const c = await tx.case.deleteMany({ where: { id: { in: cases } } });
    if (goUsers.length) {
      await tx.document.deleteMany({ where: { uploaderId: { in: goUsers } } });
      await tx.caseNote.deleteMany({ where: { authorId: { in: goUsers } } });
      await tx.caseUpdate.deleteMany({ where: { authorId: { in: goUsers } } });
      await tx.case.updateMany({ where: { lawyerId: { in: goUsers } }, data: { lawyerId: null } });
    }
    const u = await tx.user.deleteMany({ where: { id: { in: goUsers } } });
    const m = await tx.mediaItem.deleteMany({ where: { id: { in: media } } });
    const msg = await tx.contactMessage.deleteMany({ where: { id: { in: messages } } });
    return { reviews: r.count, cases: c.count, users: u.count, media: m.count, messages: msg.count, kept: blocked.size };
  });
  return { ...result, files: [...docs.map((d) => d.storageKey), ...mediaKeys] };
}
