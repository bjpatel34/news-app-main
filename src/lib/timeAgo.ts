export function timeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  const intervals: [number, string, string][] = [
    [31536000, 'year', 'years'],
    [2592000, 'month', 'months'],
    [86400, 'day', 'days'],
    [3600, 'hour', 'hours'],
    [60, 'minute', 'minutes'],
  ];

  for (const [secondsInInterval, singular, plural] of intervals) {
    const count = Math.floor(seconds / secondsInInterval);
    if (count >= 1) {
      return `${count} ${count === 1 ? singular : plural} ago`;
    }
  }

  return 'Just now';
}
