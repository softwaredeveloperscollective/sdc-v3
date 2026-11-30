/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */import { z } from "zod";
import { createTRPCRouter, publicProcedure, adminProcedure } from "@/server/api/trpc";
import { syncGitHubContributors } from "@/server/schedules/syncContributors";
import { contributorSchema } from "@/server/api/routers/schema/contributor"; 

export const contributorsRouter = createTRPCRouter({
  getAll: publicProcedure
    .output(z.array(contributorSchema))
    .query(async ({ ctx }) => {
      return await ctx.prisma.contributor.findMany({
        where: { showPublic: true },
        orderBy: { sortRank: 'asc' },
      });
  }),

  updateVisibility: adminProcedure
    .input(
      z.object({
        id: z.string(),
        showPublic: z.boolean(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return await ctx.prisma.contributor.update({
        where: { id: input.id },
        data: { showPublic: input.showPublic },
      });
    }),

  updateFromGitHub: adminProcedure.mutation(({ ctx }) =>
    syncGitHubContributors(ctx.prisma),
  ),
});
