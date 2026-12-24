import type { MetadataRoute } from "next";
import { articles } from "@/lib/data/knowledge";
import { guideCards } from "@/lib/data/guides";
import { allLessons, lessonHref } from "@/lib/data/paths";
import { duaCategories } from "@/lib/data/duas";
import { getCanonicalSurahPath, surahNames } from "@/lib/data/surah-names";
import { getBookSections } from "@/lib/api/hadith";
import { getBookSlug } from "@/lib/utils";

export const dynamic = "force-static";

const lastModified = new Date("2026-12-22T00:00:00.000Z");
const hadithBooks = ["bukhari", "muslim", "abudawud"] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.faithjourney.pro";

  const staticRoutes = [
    "",
    "/quran",
    "/hadith",
    "/prayer-times",
    "/qibla",
    "/tasbih",
    "/knowledge",
    "/duas",
    "/names",
    "/zakat",
    "/wonders",
    "/guides",
    "/support",
    "/terms",
    "/privacy",
    "/account-deletion",
    "/learn",
    "/journey",
    "/journal",
    "/worship",
    "/ruqyah",
    "/quran/listen",
    "/guides/tajweed",
    "/calendar",
    "/beta",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority: 1,
  }));

  const guideRoutes = [
    "/guides/salah/tables",
    ...guideCards.map((guide) => `/guides/${guide.slug}`),
    ...allLessons.map(lessonHref),
    ...Object.keys(duaCategories).map((category) => `/duas/${category}`),
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  const surahRoutes = surahNames.map((_, index) => ({
    url: `${baseUrl}${getCanonicalSurahPath(index + 1)}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const hadithRoutes = hadithBooks.map((book) => ({
    url: `${baseUrl}/hadith/${getBookSlug(book)}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const hadithSectionGroups = await Promise.all(
    hadithBooks.map(async (book) => {
      const sections = await getBookSections(book);
      return sections.map((section) => ({
        url: `${baseUrl}/hadith/${getBookSlug(book)}/${section.number}`,
        lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }));
    }),
  );

  const articleRoutes = articles.map((article) => ({
    url: `${baseUrl}/knowledge/${article.slug}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [
    ...staticRoutes,
    ...guideRoutes,
    ...surahRoutes,
    ...hadithRoutes,
    ...hadithSectionGroups.flat(),
    ...articleRoutes,
  ];
}
