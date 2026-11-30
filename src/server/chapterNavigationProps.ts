import type { GetStaticPaths, GetStaticProps } from "next";
import { getChapterNavigation } from "@/server/queries/chapterNavigation";
import { CHAPTER_NAVIGATION_STALE_TIME, type ChapterNavigationProps } from "@/utils/chapterNavigation";

// Only public navigation is prerendered. Sessions and page-specific data still
// load through their existing authenticated client queries.
export const getChapterNavigationProps: GetStaticProps<ChapterNavigationProps> = async () => {
  // Support local builds without database credentials; the client can still fetch.
  if (!process.env.DATABASE_URL) return { props: {}, revalidate: 60 };

  const chapters = await getChapterNavigation();
  return {
    props: { chapterNavigation: { chapters, updatedAt: Date.now() } },
    revalidate: CHAPTER_NAVIGATION_STALE_TIME / 1000,
  };
};

export const getChapterNavigationPaths: GetStaticPaths = async () => ({
  paths: [],
  fallback: "blocking",
});
