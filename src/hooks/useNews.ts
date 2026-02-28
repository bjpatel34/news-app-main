import { useQuery } from '@tanstack/react-query';
import { NewsItem } from '@/types/news';

const NEWS_API_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/news`;

async function fetchNews(): Promise<NewsItem[]> {
  const response = await fetch(NEWS_API_URL, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch news');
  }

  return response.json();
}

export function useNews() {
  return useQuery({
    queryKey: ['news'],
    queryFn: fetchNews,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
    retry: 3,
  });
}
