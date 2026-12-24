import { getFirebaseAuth, isFirebaseConfigured } from "./firebase";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const MANAGEMENT_API_BASE_URL =
  process.env.NEXT_PUBLIC_MANAGEMENT_API_URL || "http://localhost:8001";

function isManagementRoute(path: string, method?: string): boolean {
  const m = (method || "GET").toUpperCase();
  if (
    path.startsWith("/venues") ||
    path.startsWith("/speakers") ||
    path.startsWith("/dashboard") ||
    path.startsWith("/storage")
  ) {
    return true;
  }
  if (path === "/groups" && m === "POST") return true;
  if (/^\/groups\/[^/]+\/(members|leaders)/.test(path)) return true;
  if (/^\/groups\/[^/]+$/.test(path) && (m === "PATCH" || m === "DELETE")) {
    return true;
  }
  if (path === "/super-groups" && m === "POST") return true;
  if (/^\/super-groups\/[^/]+$/.test(path) && (m === "PATCH" || m === "DELETE")) {
    return true;
  }
  if (path === "/events" && m === "POST") return true;
  if (
    /^\/events\/[^/]+\/(manage|publish|attendees|checkpoints|checkin|analytics|team|certificates|tiers)/.test(
      path
    )
  ) {
    return true;
  }
  if (/^\/events\/[^/]+\/sessions\/manage/.test(path)) return true;
  if (/^\/events\/[^/]+\/sessions/.test(path) && m !== "GET") return true;
  if (/^\/events\/[^/]+\/coupons/.test(path) && !path.includes("/validate")) {
    return true;
  }
  if (/^\/events\/[^/]+$/.test(path) && (m === "PATCH" || m === "DELETE")) {
    return true;
  }
  return false;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export const TOKEN_STORAGE_KEY = "cuebase_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit & {
    requireAuth?: boolean;
    service?: "attendee" | "management";
  } = {}
): Promise<T> {
  const { requireAuth = true, service, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders);

  if (!headers.has("Content-Type") && rest.body && !(rest.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (typeof window !== "undefined") {
    const localToken = getStoredToken();
    if (localToken) {
      headers.set("Authorization", `Bearer ${localToken}`);
    } else if (isFirebaseConfigured) {
      const auth = getFirebaseAuth();
      const currentUser = auth.currentUser;
      if (currentUser) {
        const token = await currentUser.getIdToken();
        headers.set("Authorization", `Bearer ${token}`);
      } else if (requireAuth) {
        throw new ApiError("Authentication required", 401);
      }
    } else if (requireAuth) {
      throw new ApiError("Authentication required", 401);
    }
  }

  const useManagement =
    service === "management" ||
    (service !== "attendee" && isManagementRoute(path, rest.method));
  const baseUrl = useManagement ? MANAGEMENT_API_BASE_URL : API_BASE_URL;

  const res = await fetch(`${baseUrl}${path}`, {
    ...rest,
    headers,
  });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (typeof errBody?.detail === "string") {
        detail = errBody.detail;
      } else if (Array.isArray(errBody?.detail)) {
        detail = errBody.detail.map((d: { msg?: string }) => d.msg).join(", ");
      }
    } catch {
      // ignore non-json error body
    }
    throw new ApiError(detail, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return (await res.json()) as T;
  }
  return (await res.text()) as T;
}

// --- Shared Types ---
export interface VenueRoom {
  id: string;
  venue_id: string;
  name: string;
  capacity: number;
  floor_or_block?: string | null;
}

export interface Venue {
  id: string;
  organizer_id: string;
  name: string;
  address: string;
  city: string;
  map_url?: string | null;
  total_capacity: number;
  notes?: string | null;
  rooms: VenueRoom[];
  created_at: string;
}

export interface SocialLinks {
  linkedin?: string | null;
  twitter?: string | null;
  website?: string | null;
}

export interface Speaker {
  id: string;
  organizer_id: string;
  name: string;
  title: string;
  organization: string;
  bio: string;
  photo_url?: string | null;
  social_links: SocialLinks;
  created_at: string;
}

export interface SessionItem {
  id: string;
  event_id: string;
  room_id?: string | null;
  room?: VenueRoom | null;
  checkpoint_id?: string | null;
  checkpoint_name?: string | null;
  title: string;
  description: string;
  track: string;
  start_time: string;
  end_time: string;
  capacity?: number | null;
  speakers: Speaker[];
}

export interface TicketTier {
  id: string;
  event_id: string;
  name: string;
  description?: string | null;
  price_paise: number;
  quantity: number;
  sold_count: number;
  is_active: boolean;
}

export interface Coupon {
  id: string;
  event_id: string;
  code: string;
  discount_type: "PERCENT" | "FLAT";
  discount_value: number;
  max_uses?: number | null;
  used_count: number;
  expires_at?: string | null;
  is_active: boolean;
}

export interface Checkpoint {
  id: string;
  event_id: string;
  name: string;
  description?: string | null;
  is_default: boolean;
  is_mandatory: boolean;
  created_at: string;
}

export interface PageBlockConfig {
  id: string;
  type: "poster" | "header" | "tickets" | "about" | "venue" | "sessions" | "speakers";
  col_span: 4 | 6 | 8 | 12;
  height: "compact" | "normal" | "tall";
  visible: boolean;
}

export interface EventPublicItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  start_date: string;
  end_date?: string | null;
  start_time: string;
  venue_name: string;
  city: string;
  is_free: boolean;
  min_price_inr?: number | null;
  spots_remaining: number;
  status: string;
  theme_preset?: string;
  bg_pattern?: string;
  thumbnail_preset?: string | null;
  thumbnail_url?: string | null;
  show_details_over_thumbnail?: boolean;
}

export interface EventPublicDetail {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  start_date: string;
  start_time: string;
  end_date?: string | null;
  end_time?: string | null;
  venue_name: string;
  city: string;
  venue?: Venue | null;
  is_free: boolean;
  has_extension_pack: boolean;
  max_capacity: number;
  registrations_count: number;
  spots_remaining: number;
  status: string;
  theme_preset?: string;
  bg_pattern?: string;
  layout_format?: string;
  font_preset?: string;
  thumbnail_preset?: string | null;
  thumbnail_url?: string | null;
  show_details_over_thumbnail?: boolean;
  custom_layout_enabled?: boolean;
  page_blocks?: PageBlockConfig[];
  tiers: TicketTier[];
  sessions: SessionItem[];
  speakers: Speaker[];
}

export interface EventManage {
  id: string;
  organizer_id: string;
  venue_id?: string | null;
  venue?: Venue | null;
  title: string;
  slug: string;
  description: string;
  category: string;
  start_date: string;
  start_time: string;
  end_date?: string | null;
  end_time?: string | null;
  venue_name: string;
  city: string;
  is_free: boolean;
  has_extension_pack: boolean;
  max_capacity: number;
  status: "DRAFT" | "PUBLISHED" | "ENDED";
  theme_preset?: string;
  bg_pattern?: string;
  layout_format?: string;
  font_preset?: string;
  thumbnail_preset?: string | null;
  thumbnail_url?: string | null;
  show_details_over_thumbnail?: boolean;
  custom_layout_enabled?: boolean;
  page_blocks?: PageBlockConfig[];
  role: "OWNER" | "EVENT_MANAGEMENT" | "TICKET_MANAGEMENT" | "ANALYTICS" | "ATTENDANCE";
  registrations_count: number;
  checked_in_count: number;
  tiers: TicketTier[];
  coupons: Coupon[];
  checkpoints: Checkpoint[];
  created_at: string;
}

export interface CheckinLog {
  id: string;
  checkpoint_id: string;
  checkpoint_name: string;
  day_number: number;
  checked_in_at: string;
  checked_out_at?: string | null;
}

export interface RegistrationItem {
  id: string;
  event_id: string;
  event_title: string;
  event_slug: string;
  event_start_date: string;
  event_end_date?: string | null;
  event_start_time: string;
  event_venue_name: string;
  event_city: string;
  tier_name?: string | null;
  attendee_name: string;
  attendee_email: string;
  qr_token: string;
  payment_status: string;
  amount_paid_paise: number;
  created_at: string;
  checkins: CheckinLog[];
}

export interface EventAttendee {
  id: string;
  user_id: string;
  attendee_name: string;
  attendee_email: string;
  tier_name?: string | null;
  qr_token: string;
  payment_status: string;
  amount_paid_paise: number;
  created_at: string;
  checkins: CheckinLog[];
  certificate_issued: boolean;
}

export interface EventAnalytics {
  event_id: string;
  total_registrations: number;
  checked_in_unique: number;
  check_in_rate_percent: number;
  gross_revenue_paise: number;
  platform_fee_paise: number;
  net_payout_paise: number;
  tier_breakdown: {
    tier_id: string;
    name: string;
    price_paise: number;
    sold: number;
    quantity: number;
    revenue_paise: number;
  }[];
  coupon_redemptions: {
    code: string;
    used_count: number;
    max_uses?: number | null;
  }[];
  checkpoint_footfall: {
    checkpoint_id: string;
    name: string;
    count: number;
  }[];
}

export interface VolunteerMember {
  id: string;
  event_id: string;
  user_id?: string | null;
  email: string;
  name?: string | null;
  role: "ATTENDANCE" | "ANALYTICS" | "TICKET_MANAGEMENT" | "EVENT_MANAGEMENT";
  created_at: string;
}

export interface CertificateItem {
  id: string;
  event_id: string;
  event_title: string;
  event_slug: string;
  event_start_date: string;
  registration_id: string;
  attendee_name: string;
  attendee_email: string;
  certificate_code: string;
  issued_at: string;
  download_url: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id?: string | null;
  email: string;
  name?: string | null;
  role: string;
  joined_at: string;
}

export interface GroupItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  city: string;
  category: string;
  thumbnail_url?: string | null;
  logo_url?: string | null;
  owner_id: string;
  super_group_id?: string | null;
  super_group_name?: string | null;
  super_group_slug?: string | null;
  members_count: number;
  leaders: GroupMember[];
  is_member: boolean;
  my_role?: string | null;
  created_at: string;
}

export interface GroupDetail extends GroupItem {
  events: EventPublicItem[];
}

export interface SuperGroupItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  logo_url?: string | null;
  banner_url?: string | null;
  owner_id: string;
  plan_seats_purchased: number;
  groups_used: number;
  price_per_group_inr: number;
  created_at: string;
  groups: GroupItem[];
}

export async function uploadImageToSupabase(
  file: File,
  folder: string = "groups"
): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  form.append("folder", folder);
  const res = await apiFetch<{ url: string }>("/storage/upload", {
    method: "POST",
    service: "management",
    body: form,
  });
  return res.url;
}
