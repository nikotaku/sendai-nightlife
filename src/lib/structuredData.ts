// 構造化データ（JSON-LD）。画面に出しているのと同じデータから作るので、表示と食い違わない。

import { SITE } from '../site.config';
import { articlePath, categoryLabel, categoryPath, isoDate, type Article } from './articles';

const abs = (site: URL, path: string) => new URL(path, site).toString();

export function articleJsonLd(article: Article, site: URL) {
  const { data } = article;
  const url = abs(site, articlePath(article.id));
  const publisher = { '@type': 'Organization', name: SITE.name, url: abs(site, '/') };

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: data.title,
      description: data.description,
      datePublished: isoDate(data.publishedAt),
      dateModified: isoDate(data.updatedAt),
      inLanguage: 'ja',
      mainEntityOfPage: url,
      author: { '@type': 'Organization', name: `${SITE.name} ${SITE.editor}` },
      publisher,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ホーム', item: abs(site, '/') },
        {
          '@type': 'ListItem',
          position: 2,
          name: categoryLabel(data.category),
          item: abs(site, categoryPath(data.category)),
        },
        { '@type': 'ListItem', position: 3, name: data.title, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: data.faq.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    },
  ];
}
