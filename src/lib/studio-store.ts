import "server-only";

import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { STUDIO_KEY, emptyStudioData, parseStudioData, studioDataSchema, type StudioData } from "./studio";

export async function getStudioData(): Promise<StudioData> {
  const row = await prisma.siteSetting.findUnique({
    where: { key: STUDIO_KEY },
    select: { value: true },
  });
  return row ? parseStudioData(row.value) : emptyStudioData();
}

/** Read-modify-write inside one transaction, serialised by an advisory lock so
 *  two tabs saving at once cannot drop each other's rows. */
export async function mutateStudioData(
  mutate: (current: StudioData) => StudioData,
): Promise<StudioData> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('studio-settings'))`;
    const row = await tx.siteSetting.findUnique({
      where: { key: STUDIO_KEY },
      select: { value: true },
    });
    const next = studioDataSchema.parse(mutate(row ? parseStudioData(row.value) : emptyStudioData()));
    await tx.siteSetting.upsert({
      where: { key: STUDIO_KEY },
      create: { key: STUDIO_KEY, value: next as unknown as Prisma.InputJsonValue },
      update: { value: next as unknown as Prisma.InputJsonValue },
    });
    return next;
  });
}
