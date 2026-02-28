interface NewsCardSkeletonProps {
  variant?: 'default' | 'compact' | 'featured';
}

export function NewsCardSkeleton({ variant = 'default' }: NewsCardSkeletonProps) {
  if (variant === 'compact') {
    return (
      <div className="news-card p-4">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <div className="flex gap-2 mb-2">
              <div className="skeleton h-5 w-16" />
              <div className="skeleton h-5 w-20" />
            </div>
            <div className="skeleton h-4 w-full mb-1" />
            <div className="skeleton h-4 w-3/4 mb-2" />
            <div className="skeleton h-3 w-20" />
          </div>
          <div className="skeleton w-16 h-16 rounded-md flex-shrink-0" />
        </div>
      </div>
    );
  }

  if (variant === 'featured') {
    return (
      <div className="trending-card h-full">
        <div className="trending-card-inner flex flex-col h-full">
          <div className="flex gap-2 mb-3">
            <div className="skeleton h-5 w-16" />
            <div className="skeleton h-5 w-20" />
          </div>
          <div className="skeleton h-6 w-full mb-2" />
          <div className="skeleton h-6 w-full mb-2" />
          <div className="skeleton h-6 w-2/3 mb-3 flex-1" />
          <div className="flex items-center justify-between pt-3 border-t border-border mt-auto">
            <div className="skeleton h-4 w-24" />
            <div className="skeleton h-4 w-4 rounded" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="news-card overflow-hidden">
      <div className="skeleton aspect-video" />
      <div className="p-5">
        <div className="flex gap-2 mb-3">
          <div className="skeleton h-5 w-16" />
          <div className="skeleton h-5 w-20" />
        </div>
        <div className="skeleton h-6 w-full mb-2" />
        <div className="skeleton h-6 w-3/4 mb-4" />
        <div className="skeleton h-4 w-full mb-1" />
        <div className="skeleton h-4 w-2/3 mb-4" />
        <div className="flex items-center justify-between">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-8 w-16 rounded-md" />
        </div>
      </div>
    </div>
  );
}
