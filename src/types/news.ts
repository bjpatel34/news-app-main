export interface NewsItem {
  id: string;
  title: string;
  source: string;
  link: string;
  originalUrl: string | null;
  publishedAt: string;
  snippet: string;
  image: string | null;
  category: 'politics' | 'business' | 'sports' | 'tech' | 'world' | 'entertainment' | 'other';
  trendScore: number;
}

export type Category = NewsItem['category'] | 'all';

export const CATEGORY_LABELS: Record<Category, string> = {
  all: 'All News',
  politics: 'Politics',
  business: 'Business',
  sports: 'Sports',
  tech: 'Technology',
  world: 'World',
  entertainment: 'Entertainment',
  other: 'Other',
};

export const CATEGORY_ICONS: Record<Category, string> = {
  all: '📰',
  politics: '🏛️',
  business: '💼',
  sports: '⚽',
  tech: '💻',
  world: '🌍',
  entertainment: '🎬',
  other: '📌',
};
