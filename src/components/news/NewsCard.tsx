import { ArrowRight } from "lucide-react";
import { NewsItem } from "@/types/news";
import { CategoryBadge } from "./CategoryBadge";
import { timeAgo } from "@/lib/timeAgo";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface NewsCardProps {
  item: NewsItem;
  variant?: "default" | "compact" | "featured";
}

// Check if URL is a valid publisher URL (not a Google redirect)
function isValidPublisherUrl(url: string): boolean {
  if (!url) return false;
  return !url.includes("news.google.com") && !url.includes("google.com/rss");
}

export function NewsCard({ item, variant = "default" }: NewsCardProps) {
  const publisherUrl = item.originalUrl || item.link;
  const canOpen = isValidPublisherUrl(publisherUrl);

  const handleClick = () => {
    if (canOpen) {
      window.open(publisherUrl, "_blank", "noopener,noreferrer");
    }
  };
  const cardContent = (content: React.ReactNode) => {
    if (!canOpen) {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="cursor-not-allowed opacity-80">{content}</div>
            </TooltipTrigger>
            <TooltipContent>
              <p>Original source unavailable</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }
    return content;
  };

  if (variant === "compact") {
    return cardContent(
      <article
        className={`news-card group ${canOpen ? "cursor-pointer" : ""}`}
        onClick={handleClick}
      >
        <div className="flex items-start gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <CategoryBadge category={item.category} />
            </div>
            <h3
              className={`font-semibold text-sm line-clamp-2 transition-colors ${canOpen ? "group-hover:text-accent group-hover:underline" : ""}`}
            >
              {item.title}
            </h3>
            <p className="text-xs text-muted-foreground mt-2">
              {item.source} · {timeAgo(item.publishedAt)}
            </p>
          </div>
          {item.image && (
            <img
              src={item.image}
              alt=""
              className="w-16 h-16 object-cover rounded flex-shrink-0"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          )}
        </div>
      </article>,
    );
  }

  if (variant === "featured") {
    return cardContent(
      <article
        className={`trending-card group h-full ${canOpen ? "cursor-pointer" : ""}`}
        onClick={handleClick}
      >
        <div className="flex flex-col h-full">
          <div className="mb-3">
            <CategoryBadge category={item.category} />
          </div>
          <h3
            className={`font-semibold text-base line-clamp-3 mb-3 transition-colors flex-1 ${canOpen ? "group-hover:text-accent group-hover:underline" : ""}`}
          >
            {item.title}
          </h3>
          <div className="flex items-center justify-between mt-auto pt-3 border-t border-border">
            <span className="text-xs text-muted-foreground">
              {item.source} · {timeAgo(item.publishedAt)}
            </span>
          </div>
        </div>
      </article>,
    );
  }

  return cardContent(
    <article
      className={`bg-card border border-border rounded-md overflow-hidden group ${canOpen ? "cursor-pointer" : ""}`}
      onClick={handleClick}
    >
      {item.image && (
        <div className="aspect-video overflow-hidden">
          <img
            src={item.image}
            alt=""
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).parentElement!.style.display =
                "none";
            }}
          />
        </div>
      )}
      <div className="p-4">
        <div className="mb-2">
          <CategoryBadge category={item.category} />
        </div>
        <h3
          className={`font-semibold text-base line-clamp-2 mb-2 transition-colors ${canOpen ? "group-hover:text-accent group-hover:underline" : ""}`}
        >
          {item.title}
        </h3>
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {item.source} · {timeAgo(item.publishedAt)}
          </span>
          {canOpen ? (
            <span className="text-xs text-accent font-medium inline-flex items-center gap-1 group-hover:underline">
              Read on source <ArrowRight className="w-3 h-3" />
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">
              Source unavailable
            </span>
          )}
        </div>
      </div>
    </article>,
  );
}
