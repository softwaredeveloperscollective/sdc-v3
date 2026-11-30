export const CHAPTER_NAVIGATION_STALE_TIME = 5 * 60 * 1000;

export type ChapterNavigationProps = {
  chapterNavigation?: {
    chapters: { id: string; name: string }[];
    updatedAt: number;
  };
};
