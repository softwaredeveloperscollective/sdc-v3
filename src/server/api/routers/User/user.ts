import {
  createTRPCRouter,
  protectedProcedure,
  adminProcedure,
  editorProcedure,
  publicProcedure,
} from "@/server/api/trpc";
import { z } from "zod";

export const userRouter = createTRPCRouter({
  getAll: editorProcedure.query(async ({ ctx }) => {
    return await ctx.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        title: true,
      },
      orderBy: {
        name: "asc",
      },
    });
  }),

  // These contacts are intentionally displayed for technology-stack requests.
  getAdmins: publicProcedure.query(async ({ ctx }) => {
    const admins = await ctx.prisma.user.findMany({
      where: {
        role: "ADMIN",
      },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return admins;
  }),

  updateRole: adminProcedure
    .input(
      z.object({
        id: z.string(),
        role: z.enum(["USER", "MOD", "ADMIN"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return await ctx.prisma.user.update({
        where: {
          id: input.id,
        },
        data: {
          role: input.role,
        },
      });
    }),

  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return await ctx.prisma.user.findUnique({
        where: {
          id: input.id,
        },
        select: {
          id: true,
          name: true,
          image: true,
          title: true,
          github: true,
          twitter: true,
          linkedin: true,
          website: true,
          createdAt: true,
          techs: {
            select: {
              id: true,
              tech: {
                select: {
                  label: true,
                  imgUrl: true,
                },
              },
            },
          },
        },
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        title: z.string().optional(),
        github: z.string().optional(),
        twitter: z.string().optional(),
        linkedin: z.string().optional(),
        website: z.string().optional(),
        techs: z.array(z.string()).optional(),
        ogTechs: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return await ctx.prisma.user.update({
        where: {
          id: ctx.session.user.id,
        },
        data: {
          ...(input.title !== undefined && {
            title: input.title.trim() || null,
          }),
          ...(input.github !== undefined && {
            github: input.github.trim() || null,
          }),
          ...(input.twitter !== undefined && {
            twitter: input.twitter.trim() || null,
          }),
          ...(input.linkedin !== undefined && {
            linkedin: input.linkedin.trim() || null,
          }),
          ...(input.website !== undefined && {
            website: input.website.trim() || null,
          }),
          ...(input.techs &&
            input.ogTechs && {
              techs: {
                connectOrCreate: input.techs.map((tech) => ({
                  where: {
                    id: tech,
                  },
                  create: {
                    masterTechId: tech,
                  },
                })),
                disconnect: input.ogTechs.map((tech) => ({
                  id: tech,
                })),
              },
            }),
        },
      });
    }),
});
