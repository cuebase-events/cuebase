import { cacheLife, cacheTag } from "next/cache";
import type { PublicEvent } from "@/components/landing/UpcomingEventsSection";

export async function getCachedUpcomingEvents(): Promise<PublicEvent[]> {
  "use cache";
  cacheLife("minutes"); // Caches result (15 min stale / 1 min revalidate); use "hours" if events change less often
  cacheTag("upcoming-events"); // Revalidate on-demand via revalidateTag("upcoming-events") when an organizer publishes an event

  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

    const res = await fetch(`${baseUrl}/events?status=upcoming&limit=6`);
    if (!res.ok) return [];

    const data = await res.json();

    return (data.events ?? data).map((item: any) => {
      const startLabel = new Date(item.start_date)
        .toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
        .toUpperCase();
      const endLabel =
        item.end_date && item.end_date !== item.start_date
          ? new Date(item.end_date)
              .toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
              .toUpperCase()
          : null;

      return {
        id: String(item.id),
        slug: item.slug,
        title: item.title,
        dateLabel: endLabel ? `${startLabel} → ${endLabel}` : startLabel,
        timeLabel: item.start_time,
        venue: item.venue_name,
        city: item.city,
        category: item.category,
        isFree: item.is_free,
        startingPriceInr: item.min_price_inr,
        spotsRemaining: item.spots_remaining,
        thumbnailPreset: item.thumbnail_preset,
        thumbnailUrl: item.thumbnail_url,
      };
    });
  } catch {
    return [];
  }
}