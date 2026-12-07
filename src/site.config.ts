// サイト全体の名前・説明・カテゴリ。名前を決めたらここだけ直す。

export const SITE = {
  name: '仙台ナイトライフ',
  tagline: '編集部が確かめた、仙台の夜の情報',
  description:
    '仙台・国分町を中心に、夜の過ごし方・エリア・ジャンル・料金を編集部が整理して紹介する情報サイト。',
  locale: 'ja_JP',
  /** 記事の書き手（構造化データの author / publisher にも使う） */
  editor: '編集部',
} as const;

/**
 * 記事のカテゴリ。内部リンクの方針（エリア → 店舗・ジャンル、ジャンル → 料金比較・初心者向け、
 * 比較 → 個別解説）に合わせて4つに分ける。
 */
export const CATEGORIES = {
  area: {
    label: 'エリア',
    description: '国分町・一番町など、仙台の夜のエリアごとの特徴と過ごし方。',
  },
  genre: {
    label: 'ジャンル',
    description: 'バー・居酒屋・ラウンジなど、ジャンルごとの楽しみ方と選び方。',
  },
  compare: {
    label: '料金・比較',
    description: '料金相場や営業時間を、ジャンル・エリアごとに比べて整理。',
  },
  guide: {
    label: '初心者ガイド',
    description: '初めての人が知っておきたい基本・マナー・注意点。',
  },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;
export const CATEGORY_KEYS = Object.keys(CATEGORIES) as CategoryKey[];
