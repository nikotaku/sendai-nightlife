import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIES, type CategoryKey } from '../site.config';

export type Article = CollectionEntry<'articles'>;

/** 下書き（draft: true）を出すか。手元（npm run dev）と Vercel のプレビューでは出す */
export function showDrafts(): boolean {
  return (
    import.meta.env.DEV ||
    process.env.SHOW_DRAFTS === '1' ||
    process.env.VERCEL_ENV === 'preview'
  );
}

/** 公開する記事（更新日の新しい順） */
export async function getArticles(): Promise<Article[]> {
  const drafts = showDrafts();
  const all = await getCollection('articles', ({ data }) => drafts || !data.draft);
  return all.sort((a, b) => b.data.updatedAt.getTime() - a.data.updatedAt.getTime());
}

export const articlePath = (id: string) => `/articles/${id}/`;
export const categoryPath = (key: string) => `/category/${key}/`;
export const categoryLabel = (key: string) =>
  CATEGORIES[key as CategoryKey]?.label ?? key;

const dateFormatter = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

/** 2026年12月7日 */
export const formatDate = (d: Date) => dateFormatter.format(d);

/** 2026-12-07（<time datetime> と構造化データ用） */
export function isoDate(d: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
  return parts; // en-CA は YYYY-MM-DD
}

export const sameDay = (a: Date, b: Date) => isoDate(a) === isoDate(b);

interface Heading {
  depth: number;
  text: string;
}

/** テンプレートが自動で付ける見出し。本文で使うと重なる */
export const RESERVED_HEADINGS = [
  'この記事の要点',
  '目次',
  'よくある質問',
  '出典・参考情報',
  'あわせて読みたい',
];

export const BODY_H2_MIN = 4;
export const BODY_H2_MAX = 5;

/**
 * 本文の見出しが記事テンプレートの決まりに合っているか。
 * 合わないところを日本語で返す（空なら合っている）。
 */
export function headingProblems(headings: Heading[]): string[] {
  const problems: string[] = [];
  const h2 = headings.filter((h) => h.depth === 2);

  if (headings.some((h) => h.depth === 1)) {
    problems.push('本文に H1（# 見出し）があります。H1 は記事タイトルだけに使います');
  }
  if (h2.length < BODY_H2_MIN || h2.length > BODY_H2_MAX) {
    problems.push(
      `本文の H2（## 見出し）は${BODY_H2_MIN}〜${BODY_H2_MAX}個にします（今は${h2.length}個）`,
    );
  }
  let prevDepth = 1;
  for (const h of headings) {
    if (h.depth > prevDepth + 1) {
      problems.push(
        `「${h.text}」が H${h.depth} ですが、すぐ上の見出しが H${prevDepth} です（階層を飛ばさない）`,
      );
    }
    prevDepth = h.depth;
  }
  for (const h of headings) {
    if (RESERVED_HEADINGS.includes(h.text.trim())) {
      problems.push(`「${h.text}」はテンプレートが自動で付けるので、本文には書きません`);
    }
  }
  return problems;
}
