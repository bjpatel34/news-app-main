import { Category, CATEGORY_LABELS } from '@/types/news';
import { Button } from '@/components/ui/button';

interface CategoriesGridProps {
  selectedCategory: Category;
  onCategoryChange: (category: Category) => void;
  categoryCounts: Record<Category, number>;
}

export function CategoriesGrid({
  selectedCategory,
  onCategoryChange,
  categoryCounts,
}: CategoriesGridProps) {
  const categories: Category[] = ['politics', 'business', 'sports', 'tech', 'world', 'entertainment'];

  return (
    <section className="py-8 border-t border-border">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-foreground">Browse by Category</h2>
          {selectedCategory !== 'all' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCategoryChange('all')}
              className="text-muted-foreground hover:text-foreground"
            >
              Clear filter
            </Button>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? 'default' : 'outline'}
              size="sm"
              onClick={() => onCategoryChange(cat)}
              className="gap-2"
            >
              {CATEGORY_LABELS[cat]}
              <span className={`text-xs ${selectedCategory === cat ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                {categoryCounts[cat] || 0}
              </span>
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}
