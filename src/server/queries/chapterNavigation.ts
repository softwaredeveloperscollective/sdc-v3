import { prisma } from "@/server/db";

/** Public navigation data only; no event counts or chapter metadata. */
export function getChapterNavigation(db = prisma) {
  return db.chapter.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}
