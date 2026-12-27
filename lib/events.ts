import { cacheLife, cacheTag } from "next/cache";
import type { PublicEvent } from "@/components/landing/UpcomingEventsSection";
import type { EventOut, GroupOut, PaginatedResponse } from "@/lib/api";

export interface PublicOrganization {
  id: string;
  name: string;
  slug: string;
  description: string;
  brand_color: string;
  group_ids: string[];
  groups: {
    id: string;
    name: string;
    slug: string;
    location: string;
    members_count: number;
  }[];
}

export async function getCachedPublicNetworks(): Promise<PublicOrganization[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-networks");

  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    const res = await fetch(`${baseUrl}/api/v1/organizations?limit=4`);
    if (!res.ok) return [];
    return (await res.json()) as PublicOrganization[];
  } catch {
    return [];
  }
}

export async function getCachedPublicGroups(): Promise<GroupOut[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-groups");

  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    const res = await fetch(`${baseUrl}/api/v1/groups?page_size=4`);
    if (!res.ok) return [];
    const data = (await res.json()) as PaginatedResponse<GroupOut>;
    return data.items || [];
  } catch {
    return [];
  }
}

export async function getCachedUpcomingEvents(): Promise<PublicEvent[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("upcoming-events");

  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

    const res = await fetch(
      `${baseUrl}/api/v1/events?sort=upcoming&page_size=6`
    );
    if (!res.ok) return [];

    const data = (await res.json()) as PaginatedResponse<EventOut>;
    const items = data.items || [];

    return items.map((item) => {
      const start = new Date(item.start_at);
      const end = new Date(item.end_at);
      const startLabel = start
        .toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
        .toUpperCase();
      const timeLabel = start.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const sameDay = start.toDateString() === end.toDateString();
      const endLabel = !sameDay
        ? end
            .toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
            .toUpperCase()
        : null;

      return {
        id: item.id,
        slug: item.slug,
        title: item.title,
        dateLabel: endLabel ? `${startLabel} → ${endLabel}` : startLabel,
        timeLabel,
        venue:
          item.format === "ONLINE"
            ? "Online Event"
            : item.venue_name || "TBA",
        city:
          item.format === "ONLINE"
            ? "Online"
            : item.city || item.country || "In-Person",
        category: item.category,
        isFree: item.is_free,
        startingPriceInr: undefined,
        spotsRemaining:
          item.capacity != null
            ? Math.max(0, item.capacity - item.registered_count)
            : undefined,
        thumbnailPreset: "lime-orbit",
        thumbnailUrl: item.cover_url || null,
      };
    });
  } catch {
    return [];
  }
}
