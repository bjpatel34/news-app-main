import { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Navbar } from '@/components/news/Navbar';
import { TrendingSection } from '@/components/news/TrendingSection';
import { TopHeadlines } from '@/components/news/TopHeadlines';
import { CategoriesGrid } from '@/components/news/CategoriesGrid';
import { LatestFeed } from '@/components/news/LatestFeed';
import { Footer } from '@/components/news/Footer';
import { ErrorState } from '@/components/news/ErrorState';
import { useNews } from '@/hooks/useNews';
import { Category, NewsItem } from '@/types/news';

const Index = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');

  const { data: newsItems = [], isLoading, isError, refetch } = useNews();

  // Calculate category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<Category, number> = {
      all: newsItems.length,
      politics: 0,
      business: 0,
      sports: 0,
      tech: 0,
      world: 0,
      entertainment: 0,
      other: 0,
    };

    newsItems.forEach((item: NewsItem) => {
      if (counts[item.category] !== undefined) {
        counts[item.category]++;
      }
    });

    return counts;
  }, [newsItems]);

  return (
    <>
      <Helmet>
        <title>TrendingIndia - Latest Trending News from India</title>
        <meta
          name="description"
          content="Stay updated with the latest trending news from India. Politics, Business, Sports, Technology, Entertainment and more. Real-time updates from trusted sources."
        />
        <meta name="keywords" content="India news, trending news, breaking news, politics, business, sports, technology, entertainment" />
        <meta property="og:title" content="TrendingIndia - Latest Trending News from India" />
        <meta property="og:description" content="Stay updated with the latest trending news from India. Real-time updates from trusted sources." />
        <meta property="og:type" content="website" />
        <link rel="canonical" href="https://trendingindia.app" />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />

        {isError ? (
          <ErrorState onRetry={refetch} />
        ) : (
          <main>
            {/* Trending Section */}
            <TrendingSection items={newsItems} isLoading={isLoading} />

            {/* Top Headlines */}
            <TopHeadlines items={newsItems} isLoading={isLoading} />

            {/* Categories Grid */}
            <CategoriesGrid
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              categoryCounts={categoryCounts}
            />

            {/* Latest Feed with infinite scroll */}
            <LatestFeed
              items={newsItems}
              isLoading={isLoading}
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
            />
          </main>
        )}

        <Footer />
      </div>
    </>
  );
};

export default Index;
