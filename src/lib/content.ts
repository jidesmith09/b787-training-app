import { ChapterContent } from "./types";
import { getAtaLabel, getAtaCategory } from "./utils";

const chaptersWithContent = new Set([
  "21", "22", "23", "24", "25", "26", "27", "28", "29",
  "30", "31", "32", "33", "34", "35", "38", "42", "44",
  "45", "46", "47", "49", "50", "51", "52", "53", "54",
  "55", "56", "57",
  "G70", "G71", "G72", "G73", "G74", "G75", "G76", "G77",   "G78", "G79", "G80",
]);

const chapterList: { ata: string; pages: number }[] = [
  { ata: "00-20", pages: 0 },
  { ata: "21", pages: 815 },
  { ata: "22", pages: 224 },
  { ata: "23", pages: 188 },
  { ata: "24", pages: 360 },
  { ata: "25", pages: 136 },
  { ata: "26", pages: 143 },
  { ata: "27", pages: 531 },
  { ata: "28", pages: 218 },
  { ata: "29", pages: 195 },
  { ata: "30", pages: 174 },
  { ata: "31", pages: 239 },
  { ata: "32", pages: 641 },
  { ata: "33", pages: 284 },
  { ata: "34", pages: 369 },
  { ata: "35", pages: 67 },
  { ata: "38", pages: 146 },
  { ata: "42", pages: 102 },
  { ata: "44", pages: 91 },
  { ata: "45", pages: 248 },
  { ata: "46", pages: 271 },
  { ata: "47", pages: 126 },
  { ata: "49", pages: 195 },
  { ata: "50", pages: 96 },
  { ata: "51", pages: 109 },
  { ata: "52", pages: 606 },
  { ata: "53", pages: 16 },
  { ata: "54", pages: 14 },
  { ata: "55", pages: 10 },
  { ata: "56", pages: 52 },
  { ata: "57", pages: 10 },
  { ata: "G70", pages: 30 },
  { ata: "G71", pages: 140 },
  { ata: "G72", pages: 66 },
  { ata: "G73", pages: 83 },
  { ata: "G74", pages: 22 },
  { ata: "G75", pages: 62 },
  { ata: "G76", pages: 56 },
  { ata: "G77", pages: 52 },
  { ata: "G78", pages: 97 },
  { ata: "G79", pages: 76 },
  { ata: "G80", pages: 18 },
];

export interface ChapterMeta {
  ata: string;
  title: string;
  category: string;
  pages: number;
  hasContent: boolean;
}

export function getAllChapters(): ChapterMeta[] {
  return chapterList.map((ch) => ({
    ata: ch.ata,
    title: getAtaLabel(ch.ata),
    category: getAtaCategory(ch.ata),
    pages: ch.pages,
    hasContent: chaptersWithContent.has(ch.ata),
  }));
}

export function getChapterMeta(ata: string): ChapterMeta | undefined {
  const ch = chapterList.find((c) => c.ata === ata);
  if (!ch) return undefined;
  return {
    ata: ch.ata,
    title: getAtaLabel(ch.ata),
    category: getAtaCategory(ch.ata),
    pages: ch.pages,
    hasContent: chaptersWithContent.has(ch.ata),
  };
}

export async function getChapterContent(
  ata: string
): Promise<ChapterContent | null> {
  try {
    const content = await import(
      `@/content/chapters/${ata.replace("-", "_")}.json`
    );
    return content.default as ChapterContent;
  } catch {
    return null;
  }
}
