import { NewsItem } from '@/types/news';
import { cn } from '@/lib/utils';

interface CategoryBadgeProps {
  category: NewsItem['category'];
  className?: string;
}

export function CategoryBadge({ category, className }: CategoryBadgeProps) {
  const categoryClasses: Record<NewsItem['category'], string> = {
    politics: 'category-politics',
    business: 'category-business',
    sports: 'category-sports',
    tech: 'category-tech',
    world: 'category-world',
    entertainment: 'category-entertainment',
    other: 'category-other',
  };

  return (
    <span className={cn('category-badge', categoryClasses[category], className)}>
      {category}
    </span>
  );
}
