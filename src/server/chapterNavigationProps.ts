import type { GetStaticPaths, GetStaticProps } from "next";
import { getChapterNavigation } from "@/server/queries/chapterNavigation";
import { CHAPTER_NAVIGATION_STALE_TIME, type ChapterNavigationProps } from "@/utils/chapterNavigation";

// Only public navigation is prerendered. Sessions and page-specific data still
// load through their existing authenticated client queries.
export const getChapterNavigationProps: GetStaticProps<ChapterNavigationProps> = async (context) => {
  // Support local builds without database credentials; the client can still fetch.
  if (!process.env.DATABASE_URL) return { props: {}, revalidate: 60 };

  try {
    const chapters = await getChapterNavigation();
    return {
      props: { chapterNavigation: { chapters, updatedAt: Date.now() } },
      revalidate: CHAPTER_NAVIGATION_STALE_TIME / 1000,
    };
  } catch (error) {
    // Preview databases may not be provisioned yet. Do not make a deployment
    // depend on build-time database access; retain the existing client fallback.
    if (context.revalidateReason === "build") {
      console.warn("Chapter navigation unavailable during build; using client fallback.");
      return { props: {}, revalidate: 60 };
    }
    // Throw during ISR so Next retains the last successfully generated page.
    throw error;
  }
};

export const getChapterNavigationPaths: GetStaticPaths = async () => ({
  paths: [],
  fallback: "blocking",
});
