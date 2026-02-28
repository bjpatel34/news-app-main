import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

// Simple in-memory cache
interface CacheEntry {
  data: NewsItem[];
  timestamp: number;
}

let cache: CacheEntry | null = null;
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

interface NewsItem {
  id: string;
  title: string;
  source: string;
  link: string;
  originalUrl: string | null;
  publishedAt: string;
  snippet: string;
  image: string | null;
  category: string;
  trendScore: number;
}

// Simple hash function for stable IDs
function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}

// Extract source from title (e.g., "News Title - NDTV" -> "NDTV")
function extractSource(title: string): { cleanTitle: string; source: string } {
  const separators = [' - ', ' | ', ' — '];
  for (const sep of separators) {
    const lastIndex = title.lastIndexOf(sep);
    if (lastIndex !== -1) {
      return {
        cleanTitle: title.substring(0, lastIndex).trim(),
        source: title.substring(lastIndex + sep.length).trim()
      };
    }
  }
  return { cleanTitle: title, source: 'Unknown' };
}

// Categorize based on keywords
function categorize(title: string, snippet: string): string {
  const text = (title + ' ' + snippet).toLowerCase();
  
  const categories: Record<string, string[]> = {
    politics: ['election', 'government', 'minister', 'parliament', 'congress', 'bjp', 'modi', 'rahul', 'political', 'vote', 'lok sabha', 'rajya sabha', 'chief minister', 'president', 'prime minister'],
    business: ['stock', 'market', 'economy', 'business', 'company', 'startup', 'investment', 'sensex', 'nifty', 'rupee', 'gdp', 'rbi', 'bank', 'profit', 'revenue', 'ipo'],
    sports: ['cricket', 'ipl', 'match', 'team', 'player', 'goal', 'win', 'football', 'hockey', 'badminton', 'tennis', 'olympics', 'kohli', 'rohit', 'world cup', 'championship'],
    tech: ['ai', 'technology', 'tech', 'software', 'google', 'apple', 'microsoft', 'meta', 'startup', 'digital', 'cyber', 'app', 'phone', 'computer', 'data', 'internet'],
    world: ['us', 'china', 'russia', 'pakistan', 'america', 'europe', 'global', 'international', 'world', 'foreign', 'ukraine', 'israel', 'gaza', 'nato'],
    entertainment: ['bollywood', 'movie', 'film', 'actor', 'actress', 'celebrity', 'netflix', 'show', 'music', 'song', 'album', 'concert', 'award', 'hollywood']
  };

  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some(keyword => text.includes(keyword))) {
      return category;
    }
  }
  return 'other';
}

// Calculate trend score
function calculateTrendScore(title: string, publishedAt: Date): number {
  const now = new Date();
  const ageInHours = (now.getTime() - publishedAt.getTime()) / (1000 * 60 * 60);
  
  // Recency score (higher for newer articles, max 50)
  const recencyScore = Math.max(0, 50 - (ageInHours * 2));
  
  // Keyword intensity score
  const keywords = ['breaking', 'live', 'alert', 'exclusive', 'just in', 'urgent', 'developing', 'update'];
  const titleLower = title.toLowerCase();
  const keywordScore = keywords.filter(k => titleLower.includes(k)).length * 15;
  
  return Math.round(recencyScore + keywordScore);
}

// Extract original URL from description's anchor tag or source element
function extractOriginalUrl(itemXml: string, description: string): string | null {
  // Method 1: Try to get URL from <source url="..."> element
  const sourceUrlMatch = itemXml.match(/<source[^>]+url=["']([^"']+)["']/);
  if (sourceUrlMatch && sourceUrlMatch[1]) {
    return sourceUrlMatch[1];
  }
  
  // Method 2: Extract from first anchor tag in description (usually points to original)
  const anchorMatch = description.match(/<a[^>]+href=["']([^"']+)["'][^>]*>/);
  if (anchorMatch && anchorMatch[1]) {
    const href = anchorMatch[1];
    // Make sure it's not a Google URL
    if (!href.includes('news.google.com') && !href.includes('google.com/url')) {
      return href;
    }
  }
  
  // Method 3: Look for any non-Google URL in the description
  const urlMatches = description.match(/https?:\/\/(?!news\.google\.com|google\.com)[^\s"'<>]+/g);
  if (urlMatches && urlMatches.length > 0) {
    // Return the first non-image URL
    for (const url of urlMatches) {
      if (!url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) {
        return url;
      }
    }
  }
  
  return null;
}

// Parse RSS XML
function parseRSS(xml: string): NewsItem[] {
  const items: NewsItem[] = [];
  
  // Extract items using regex (Deno doesn't have DOMParser in edge functions)
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;
  
  while ((match = itemRegex.exec(xml)) !== null) {
    const itemXml = match[1];
    
    const getTag = (tag: string): string => {
      const regex = new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>|<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`);
      const m = itemXml.match(regex);
      return m ? (m[1] || m[2] || '').trim() : '';
    };
    
    const rawTitle = getTag('title');
    const googleLink = getTag('link');
    const pubDate = getTag('pubDate');
    const description = getTag('description');
    
    if (!rawTitle || !googleLink) continue;
    
    const { cleanTitle, source } = extractSource(rawTitle);
    const publishedAt = new Date(pubDate);
    
    // Extract original publisher URL
    const originalUrl = extractOriginalUrl(itemXml, description);
    
    // Clean description (remove HTML tags)
    const snippet = description
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .substring(0, 200);
    
    // Try to extract image from description
    const imgMatch = description.match(/<img[^>]+src=["']([^"']+)["']/);
    const image = imgMatch ? imgMatch[1] : null;
    
    const item: NewsItem = {
      id: hashString(googleLink),
      title: cleanTitle,
      source,
      link: originalUrl || googleLink, // Prefer original URL
      originalUrl: originalUrl,
      publishedAt: publishedAt.toISOString(),
      snippet,
      image,
      category: categorize(cleanTitle, snippet),
      trendScore: calculateTrendScore(cleanTitle, publishedAt)
    };
    
    items.push(item);
  }
  
  return items;
}

// Boost score for similar/repeated topics
function applyDedupeBoost(items: NewsItem[]): NewsItem[] {
  const titleWords = items.map(item => 
    item.title.toLowerCase().split(/\s+/).filter(w => w.length > 4)
  );
  
  return items.map((item, i) => {
    let boost = 0;
    const myWords = new Set(titleWords[i]);
    
    for (let j = 0; j < items.length; j++) {
      if (i !== j) {
        const overlap = titleWords[j].filter(w => myWords.has(w)).length;
        if (overlap >= 2) boost += 5;
      }
    }
    
    return { ...item, trendScore: item.trendScore + boost };
  });
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Check cache
    const now = Date.now();
    if (cache && (now - cache.timestamp) < CACHE_DURATION) {
      console.log('Returning cached news data');
      return new Response(JSON.stringify(cache.data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Fetching fresh RSS data from Google News India');
    
    // Fetch RSS feed
    const rssUrl = 'https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en';
    const response = await fetch(rssUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NewsApp/1.0)',
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch RSS: ${response.status}`);
    }

    const xml = await response.text();
    let items = parseRSS(xml);
    
    // Apply dedupe boost for trending calculation
    items = applyDedupeBoost(items);
    
    // Sort by trend score for cache
    items.sort((a, b) => b.trendScore - a.trendScore);

    // Update cache
    cache = { data: items, timestamp: now };
    
    console.log(`Parsed ${items.length} news items`);

    return new Response(JSON.stringify(items), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in news function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
