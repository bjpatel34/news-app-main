import { useState } from "react";
import { Clock, ChevronDown } from "lucide-react";
import { NewsItem, Category, CATEGORY_LABELS } from "@/types/news";
import { NewsCard } from "./NewsCard";
import { NewsCardSkeleton } from "./NewsCardSkeleton";
import { Button } from "@/components/ui/button";
import { AdPlaceholder } from "./AdPlaceholder";

interface LatestFeedProps {
  items: NewsItem[];
  isLoading: boolean;
  selectedCategory: Category;
  searchQuery: string;
}

// Helper to insert ads every 3 items on desktop
function insertAdsIntoGrid(items: NewsItem[], isLoading: boolean) {
  if (isLoading) return null;

  const result: React.ReactNode[] = [];
  // let adCount = 0;

  items.forEach((item, index) => {
    result.push(
      <div
        key={item.id}
        className="animate-fade-in"
        style={{ animationDelay: `${(index % 12) * 30}ms` }}
      >
        <NewsCard item={item} variant="compact" />
      </div>,
    );

    // After every 3rd item, add an ad placeholder (desktop only)
    // if ((index + 1) % 3 === 0) {
    //   result.push(<AdPlaceholder key={`ad-${adCount++}`} />);
    // }
  });

  return result;
}

export function LatestFeed({
  items,
  isLoading,
  selectedCategory,
  searchQuery,
}: LatestFeedProps) {
  const [displayCount, setDisplayCount] = useState(12);

  // Filter items based on category and search
  const filteredItems = items.filter((item) => {
    const matchesCategory =
      selectedCategory === "all" || item.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.snippet.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Sort by date
  const sortedItems = filteredItems
    .slice()
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );

  const visibleItems = sortedItems.slice(0, displayCount);
  const hasMore = displayCount < sortedItems.length;

  const loadMore = () => {
    setDisplayCount((prev) => prev + 12);
  };

  return (
    <section className="py-10 md:py-14 border-t border-border">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            <h2 className="text-2xl font-bold text-foreground">
              {selectedCategory === "all"
                ? "Latest News"
                : CATEGORY_LABELS[selectedCategory]}
            </h2>
          </div>
          {searchQuery && (
            <p className="text-sm text-muted-foreground">
              {filteredItems.length} results for "{searchQuery}"
            </p>
          )}
        </div>

        {filteredItems.length === 0 && !isLoading ? (
          <div className="text-center py-12">
            <p className="text-base text-muted-foreground">
              No news found matching your criteria.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Try adjusting your search or category filter.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {isLoading
                ? Array.from({ length: 12 }).map((_, i) => (
                    <NewsCardSkeleton key={i} variant="compact" />
                  ))
                : insertAdsIntoGrid(visibleItems, isLoading)}
            </div>

            {hasMore && !isLoading && (
              <div className="text-center mt-10">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={loadMore}
                  className="gap-2"
                >
                  Load More <ChevronDown className="w-4 h-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
