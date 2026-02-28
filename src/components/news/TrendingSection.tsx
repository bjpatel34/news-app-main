import { TrendingUp } from "lucide-react";
import { NewsItem } from "@/types/news";
import { NewsCard } from "./NewsCard";
import { NewsCardSkeleton } from "./NewsCardSkeleton";
import { AdPlaceholder } from "./AdPlaceholder";

interface TrendingSectionProps {
  items: NewsItem[];
  isLoading: boolean;
}

export function TrendingSection({ items, isLoading }: TrendingSectionProps) {
  const trendingItems = items
    .slice()
    .sort((a, b) => b.trendScore - a.trendScore)
    .slice(0, 6);

  return (
    <section className="section-soft py-10 md:py-14">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center gap-2 mb-8">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h2 className="text-2xl font-bold text-foreground">Trending Now</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <NewsCardSkeleton key={i} variant="featured" />
            ))
          ) : (
            <>
              {trendingItems.slice(0, 3).map((item, index) => (
                <div
                  key={item.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <NewsCard item={item} variant="featured" />
                </div>
              ))}
              {/* <AdPlaceholder /> */}
              {trendingItems.slice(3, 6).map((item, index) => (
                <div
                  key={item.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${(index + 3) * 50}ms` }}
                >
                  <NewsCard item={item} variant="featured" />
                </div>
              ))}
              {/* <AdPlaceholder /> */}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
