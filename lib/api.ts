export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const API_V1_URL = `${API_BASE_URL}/api/v1`;

// Kept for backward compatibility with legacy pages until migrated in Phases 3-8
export const MANAGEMENT_API_BASE_URL =
  process.env.NEXT_PUBLIC_MANAGEMENT_API_URL || API_BASE_URL;

export const ACCESS_TOKEN_KEY = "cuebase_access_token";
export const REFRESH_TOKEN_KEY = "cuebase_refresh_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getStoredRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setStoredTokens(
  accessToken: string | null,
  refreshToken?: string | null
): void {
  if (typeof window === "undefined") return;
  if (accessToken) {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  } else {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  }
  if (refreshToken !== undefined) {
    if (refreshToken) {
      window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    } else {
      window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function tryRefreshAccessToken(): Promise<string | null> {
  const refresh = getStoredRefreshToken();
  if (!refresh) return null;
  try {
    const res = await fetch(`${API_V1_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refresh }),
    });
    if (!res.ok) {
      setStoredTokens(null, null);
      return null;
    }
    const data = (await res.json()) as {
      access_token: string;
      refresh_token: string;
    };
    setStoredTokens(data.access_token, data.refresh_token);
    return data.access_token;
  } catch {
    return null;
  }
}

export async function v1Fetch<T = unknown>(
  path: string,
  options: RequestInit & { requireAuth?: boolean } = {}
): Promise<T> {
  const { requireAuth = true, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders);

  if (
    !headers.has("Content-Type") &&
    rest.body &&
    !(rest.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }

  let token = getStoredToken();
  if (!token && requireAuth) {
    token = await tryRefreshAccessToken();
    if (!token) {
      throw new ApiError("Authentication required", 401);
    }
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let res = await fetch(`${API_V1_URL}${path}`, { ...rest, headers });

  if (res.status === 401 && requireAuth) {
    const refreshed = await tryRefreshAccessToken();
    if (refreshed) {
      headers.set("Authorization", `Bearer ${refreshed}`);
      res = await fetch(`${API_V1_URL}${path}`, { ...rest, headers });
    }
  }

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
      // ignore non-json
    }
    throw new ApiError(detail, res.status);
  }

  if (res.status === 204) return undefined as T;
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) return (await res.json()) as T;
  return (await res.text()) as T;
}

// Legacy apiFetch kept temporarily so existing pages continue to compile while migrating in Phases 3-8
export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit & {
    requireAuth?: boolean;
    service?: "attendee" | "management";
  } = {}
): Promise<T> {
  const { requireAuth = true, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders);

  if (
    !headers.has("Content-Type") &&
    rest.body &&
    !(rest.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }

  const token = getStoredToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  } else if (requireAuth) {
    throw new ApiError("Authentication required", 401);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, { ...rest, headers });
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (typeof errBody?.detail === "string") detail = errBody.detail;
    } catch {
      // ignore
    }
    throw new ApiError(detail, res.status);
  }
  if (res.status === 204) return undefined as T;
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) return (await res.json()) as T;
  return (await res.text()) as T;
}

// --- Phase 2 User & Auth Types ---
export interface PrivacySettings {
  show_email: boolean;
  show_groups: boolean;
  show_events: boolean;
}

export interface UserProfile {
  id: string;
  username: string;
  full_name: string;
  email: string;
  avatar_url?: string | null;
  bio: string;
  location: string;
  website?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  social_links: Record<string, string>;
  privacy: PrivacySettings;
  is_verified: boolean;
  status: string;
  created_at: string;
}

export interface PublicUserProfile {
  id: string;
  username: string;
  full_name: string;
  email?: string | null;
  avatar_url?: string | null;
  bio: string;
  location: string;
  website?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  social_links: Record<string, string>;
  is_verified: boolean;
  created_at: string;
}

export interface UserDashboardSummary {
  upcoming_registrations_count: number;
  past_registrations_count: number;
  groups_count: number;
  unread_notifications_count: number;
}

// --- Legacy Types (to be replaced incrementally in Phases 3-8) ---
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
  group_id?: string | null;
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
  group_id?: string | null;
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

export interface AgendaItem {
  time: string;
  title: string;
  speaker: string;
  description: string;
}

export interface EventSpeaker {
  name: string;
  title: string;
  organization: string;
  bio: string;
  photo_url?: string | null;
}

export interface EventSponsor {
  name: string;
  tier: string;
  logo_url?: string | null;
  url?: string | null;
}

export interface EventFaq {
  question: string;
  answer: string;
}

export interface EventOccurrenceOut {
  id: string;
  series_id: string;
  event_id: string;
  occurrence_index: number;
  title: string;
  start_at: string;
  end_at: string;
  venue_name: string;
  meeting_url?: string | null;
  status: "SCHEDULED" | "CANCELLED" | "COMPLETED";
}

export interface EventOut {
  id: string;
  title: string;
  slug: string;
  description: string;
  cover_url?: string | null;
  category: string;
  tags: string[];
  organizer_id: string;
  organizer?: {
    id: string;
    username: string;
    full_name: string;
    avatar_url?: string | null;
  } | null;
  group_id?: string | null;
  group?: {
    id: string;
    name: string;
    slug: string;
    logo_url?: string | null;
  } | null;
  network?: {
    id: string;
    name: string;
    slug: string;
    logo_url?: string | null;
    cover_url?: string | null;
  } | null;
  series_id?: string | null;
  start_at: string;
  end_at: string;
  timezone: string;
  format: "IN_PERSON" | "ONLINE" | "HYBRID";
  venue_name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  latitude?: number | null;
  longitude?: number | null;
  meeting_url?: string | null;
  meeting_instructions: string;
  is_free: boolean;
  capacity?: number | null;
  registered_count: number;
  waitlist_enabled: boolean;
  max_tickets_per_user: number;
  registration_opens_at?: string | null;
  registration_closes_at?: string | null;
  visibility: "PUBLIC" | "PRIVATE" | "UNLISTED";
  status: "DRAFT" | "PUBLISHED" | "CANCELLED" | "COMPLETED";
  agenda: AgendaItem[];
  speakers: EventSpeaker[];
  sponsors: EventSponsor[];
  faqs: EventFaq[];
  guidelines: string;
  refund_policy: string;
  contact_email?: string | null;
  occurrences_count: number;
  can_manage: boolean;
  my_role?: "CREATOR" | "MANAGER" | "VOLUNTEER" | null;
  my_permissions?: string[];
  created_at: string;
}

export interface TicketTierOut {
  id: string;
  event_id: string;
  name: string;
  description: string;
  ticket_type: string;
  price_paise: number;
  currency: string;
  quantity?: number | null;
  sold_count: number;
  remaining?: number | null;
  is_visible: boolean;
  max_per_user: number;
  refund_policy: string;
  created_at: string;
}

export interface RegistrationQuestion {
  id: string;
  label: string;
  question_type:
    | "SHORT_TEXT"
    | "LONG_TEXT"
    | "NUMBER"
    | "EMAIL"
    | "URL"
    | "SINGLE_CHOICE"
    | "MULTIPLE_CHOICE"
    | "CHECKBOX";
  required: boolean;
  locked?: boolean;
  options: string[];
}

export interface RegistrationOut {
  id: string;
  event_id: string;
  event_title: string;
  event_slug: string;
  event_start_at?: string | null;
  user_id: string;
  attendee_name: string;
  attendee_email: string;
  ticket_id?: string | null;
  ticket_name: string;
  quantity: number;
  unit_price_paise: number;
  total_amount_paise: number;
  currency: string;
  status: "PENDING" | "CONFIRMED" | "WAITLISTED" | "CANCELLED" | "REFUNDED";
  qr_code_token: string;
  checked_in: boolean;
  answers: Record<string, unknown>;
  created_at: string;
}

export interface CheckinOut {
  id: string;
  event_id: string;
  registration_id: string;
  attendee_id: string;
  attendee_name: string;
  attendee_email: string;
  ticket_name: string;
  method: "QR" | "MANUAL";
  checked_in_by: string;
  checked_in_at: string;
  undone_at?: string | null;
}

export interface CheckinStatsOut {
  event_id: string;
  total_registered: number;
  confirmed: number;
  waitlisted: number;
  checked_in: number;
  not_checked_in: number;
  cancelled: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface GroupMemberOut {
  id: string;
  group_id: string;
  user_id: string;
  username: string;
  full_name: string;
  email?: string | null;
  role: "OWNER" | "LEADER" | "MANAGER" | "ORGANIZER" | "VOLUNTEER" | "MEMBER";
  event_permissions?: string[];
  status: "PENDING" | "ACTIVE" | "REJECTED" | "BANNED" | "LEFT";
  answers: string[];
  joined_at: string;
}

export interface GroupOut {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  location: string;
  country?: string;
  latitude?: number | null;
  longitude?: number | null;
  logo_url?: string | null;
  cover_url?: string | null;
  website?: string | null;
  social_links: Record<string, string>;
  tags: string[];
  guidelines: string;
  membership_questions: string[];
  visibility: "PUBLIC" | "PRIVATE";
  approval_mode: "AUTO" | "MANUAL";
  owner_id: string;
  status: string;
  members_count: number;
  organizers: GroupMemberOut[];
  network?: {
    id: string;
    name: string;
    slug: string;
    logo_url?: string | null;
    cover_url?: string | null;
  } | null;
  my_role?: "OWNER" | "LEADER" | "MANAGER" | "ORGANIZER" | "VOLUNTEER" | "MEMBER" | null;
  my_membership_status?: "PENDING" | "ACTIVE" | "REJECTED" | "BANNED" | "LEFT" | null;
  created_at: string;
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
  entityType: "USER" | "GROUP" | "NETWORK" | "EVENT" = "USER",
  assetKind: "avatar" | "banner" | "logo" | "cover" | "gallery" | "speaker" | "sponsor" = "avatar",
  entityId?: string
): Promise<{ url: string; object_path: string }> {
  const form = new FormData();
  form.append("file", file);
  form.append("entity_type", entityType);
  form.append("asset_kind", assetKind);
  if (entityId) {
    form.append("entity_id", entityId);
  }
  return v1Fetch<{ url: string; object_path: string }>("/storage/upload", {
    method: "POST",
    body: form,
  });
}
