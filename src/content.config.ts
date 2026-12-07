// 記事の入れ物（src/content/articles/*.md）と、書かなければいけない項目の決まり。
// 決まりに合わない記事があると `npm run build` が止まり、理由が出る。

import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORY_KEYS } from './site.config';

/** 根拠なく使わない言葉（記事タイトルのルール） */
export const BANNED_TITLE_WORDS = ['完全版', '決定版', '完全ガイド', '保存版'] as const;

const httpUrl = z
  .url({ protocol: /^https?$/ })
  .refine((u) => !/^https?:\/\/([^/]+\.)?example\.(com|net|org|test)(\/|$)/i.test(u), {
    message: 'ひな形のURL（example.com）のままです。実在を確かめたURLを入れてください',
  });

/** 公式情報：運営元・公式サイト名と公式URL */
const officialSource = z.object({
  name: z.string().min(1),
  url: httpUrl,
  /** 料金・営業時間などを確かめた日 */
  checkedAt: z.coerce.date().optional(),
  /** 何を確かめたか（例：営業時間・料金） */
  note: z.string().optional(),
});

/** 参考記事：記事タイトルと記事URL */
const referenceSource = z.object({
  title: z.string().min(1),
  url: httpUrl,
  /** 掲載サイト名 */
  site: z.string().optional(),
  checkedAt: z.coerce.date().optional(),
});

const faqItem = z.object({
  question: z.string().min(1),
  /** 最初の一文で結論を書く。画面と構造化データの両方にそのまま出る */
  answer: z.string().min(1),
  /** 質問に対応する詳しい記事（サイト内のパス。例：/articles/kokubuncho-hours/） */
  link: z
    .object({
      href: z.string().regex(/^\/[^/]/, 'サイト内のパス（/ から始まる）を入れてください'),
      label: z.string().min(1),
    })
    .optional(),
});

const articles = defineCollection({
  loader: glob({ base: './src/content/articles', pattern: '**/*.md' }),
  schema: z
    .object({
      /** H1 になる記事タイトル */
      title: z
        .string()
        .min(1)
        .refine((t) => !BANNED_TITLE_WORDS.some((w) => t.includes(w)), {
          message: `根拠のない「${BANNED_TITLE_WORDS.join('」「')}」はタイトルに使えません`,
        }),
      /** 検索結果・SNSに出る説明（120文字前後） */
      description: z.string().min(1).max(160),
      category: z.enum(CATEGORY_KEYS as [string, ...string[]]),
      /** 主なエリア（例：国分町） */
      area: z.string().optional(),
      publishedAt: z.coerce.date(),
      updatedAt: z.coerce.date(),
      /** true の間は本番に出さない（手元とプレビューだけ） */
      draft: z.boolean().default(false),
      /** 「この記事の要点」。必ず3つ */
      keyPoints: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1)]),
      /** 「よくある質問」。原則3問 */
      faq: z.array(faqItem).min(3).max(5),
      sources: z.object({
        official: z.array(officialSource).default([]),
        references: z.array(referenceSource).default([]),
      }),
      /** 記事末尾の「あわせて読みたい」。記事のファイル名（拡張子なし）で書く */
      related: z.array(reference('articles')).max(6).default([]),
    })
    .refine((a) => a.updatedAt.getTime() >= a.publishedAt.getTime(), {
      message: '更新日（updatedAt）が公開日（publishedAt）より前になっています',
      path: ['updatedAt'],
    })
    .refine((a) => a.sources.official.length + a.sources.references.length > 0, {
      message: '出典（公式情報か参考記事）を1つ以上入れてください',
      path: ['sources'],
    }),
});

export const collections = { articles };
