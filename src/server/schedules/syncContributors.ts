import type { PrismaClient } from "@prisma/client";
import { prisma } from "@/server/db";
import { fetchGitHubContributors, fetchGitHubUserProfile } from "@/server/lib/github";

export async function syncGitHubContributors(db: PrismaClient = prisma) {
    const githubContributors = await fetchGitHubContributors();

    for (const [index, contributor] of githubContributors.entries()) {
      // Fetch user profile to get the real name
      let userProfile;
      try {
        userProfile = await fetchGitHubUserProfile(contributor.login);
      } catch (error) {
        console.warn(`Failed to fetch profile for ${contributor.login}:`, error);
        userProfile = null;
      }

      try {
        await db.contributor.upsert({
          where: { githubLogin: contributor.login },
          update: {
            name: userProfile?.name || null,
            contributions: contributor.contributions,
            sortRank: index + 1,
            imgUrl: contributor.avatar_url,
            githubUrl: contributor.html_url,
            lastFetched: new Date(),
          },
          create: {
            githubLogin: contributor.login,
            name: userProfile?.name || null,
            imgUrl: contributor.avatar_url,
            githubUrl: contributor.html_url,
            contributions: contributor.contributions,
            sortRank: index + 1,
            showPublic: true,
            lastFetched: new Date(),
          },
        });
      } catch (error) {
        console.error(`Upsert failed for contributor ${contributor.login}:`, error);
        throw error;
      }
    }

    return { success: true, count: githubContributors.length };
}
