import { DEFAULT_ADMIN_PIN, DEFAULT_SITE_DATA } from "@/data/defaultSiteData";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type {
  AdminUserItem,
  AnalyticsEvent,
  AnalyticsEventType,
  ClientItem,
  InquiryItem,
  InquiryStatus,
  PortfolioItem,
  ReviewItem,
  ServiceItem,
  SiteConfig,
  SiteDataBundle,
} from "@/types/cms";

const KEYS = {
  bundle: "jga_cms_bundle_v1",
  inquiries: "jga_cms_inquiries_v1",
  analytics: "jga_cms_analytics_v1",
  pin: "jga_cms_admin_pin_v1",
};

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("Unable to write to localStorage:", err);
  }
}

function mergeConfig(partial?: Partial<SiteConfig>): SiteConfig {
  const defaultHero = DEFAULT_SITE_DATA.config.heroShowcase!;
  const partialHero = partial?.heroShowcase;
  return {
    ...DEFAULT_SITE_DATA.config,
    ...partial,
    heroShowcase: [
      partialHero?.[0]?.imageUrl ? partialHero[0] : defaultHero[0],
      partialHero?.[1]?.imageUrl ? partialHero[1] : defaultHero[1],
      partialHero?.[2]?.imageUrl ? partialHero[2] : defaultHero[2],
    ],
    promoBanner: {
      ...DEFAULT_SITE_DATA.config.promoBanner,
      ...(partial?.promoBanner ?? {}),
    },
    contact: {
      ...DEFAULT_SITE_DATA.config.contact,
      ...(partial?.contact ?? {}),
    },
  };
}

export function getLocalBundle(): SiteDataBundle {
  const saved = readLocal<Partial<SiteDataBundle>>(KEYS.bundle, {});
  return {
    config: mergeConfig(saved.config),
    clients: saved.clients ?? DEFAULT_SITE_DATA.clients,
    portfolios: saved.portfolios ?? DEFAULT_SITE_DATA.portfolios,
    reviews: saved.reviews ?? DEFAULT_SITE_DATA.reviews,
    services: saved.services ?? DEFAULT_SITE_DATA.services,
  };
}

export async function loadSiteBundle(): Promise<SiteDataBundle> {
  if (!isSupabaseConfigured || !supabase) {
    return getLocalBundle();
  }

  try {
    const [settingsRes, clientsRes, portfoliosRes, reviewsRes, servicesRes] = await Promise.all([
      supabase.from("site_settings").select("data").eq("id", "main").maybeSingle(),
      supabase.from("clients").select("*").order("sort_order", { ascending: true }),
      supabase.from("portfolios").select("*").order("sort_order", { ascending: true }),
      supabase.from("reviews").select("*").order("created_at", { ascending: false }),
      supabase.from("services").select("*").order("sort_order", { ascending: true }),
    ]);

    const config = mergeConfig(settingsRes.data?.data as Partial<SiteConfig> | undefined);

    const clients: ClientItem[] = (clientsRes.data ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      sector: r.sector ?? "",
      logoUrl: r.logo_url,
      visible: r.visible ?? true,
      sortOrder: r.sort_order ?? 0,
    }));

    const portfolios: PortfolioItem[] = (portfoliosRes.data ?? []).map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      imageUrl: r.image_url,
      galleryUrls: Array.isArray(r.gallery_urls) ? r.gallery_urls : [],
      description: r.description ?? "",
      dimensions: r.dimensions ?? "",
      material: r.material ?? "",
      locationArea: r.location_area ?? "",
      placement:
        (r.placement as PortfolioItem["placement"]) ??
        (r.is_featured === false ? "portfolio" : "both"),
      frameShape: (r.frame_shape as PortfolioItem["frameShape"]) ?? "auto",
      isFeatured: r.is_featured ?? false,
      visible: r.visible ?? true,
      sortOrder: r.sort_order ?? 0,
      createdAt: r.created_at ?? new Date().toISOString(),
    }));

    const reviews: ReviewItem[] = (reviewsRes.data ?? []).map((r) => ({
      id: r.id,
      author: r.author,
      roleOrCompany: r.role_or_company ?? "",
      rating: r.rating ?? 5,
      comment: r.comment,
      source: (r.source as ReviewItem["source"]) ?? "Google",
      dateLabel: r.date_label ?? "",
      visible: r.visible ?? true,
      createdAt: r.created_at ?? new Date().toISOString(),
    }));

    const services: ServiceItem[] = (servicesRes.data ?? []).map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      iconName: r.icon_name ?? "Printer",
      items: Array.isArray(r.items) ? r.items : [],
      isFeatured: r.is_featured ?? true,
      seasonalTag: r.seasonal_tag ?? undefined,
      visible: r.visible ?? true,
      sortOrder: r.sort_order ?? 0,
    }));

    return {
      config,
      clients: clientsRes.data ? clients : DEFAULT_SITE_DATA.clients,
      portfolios: portfoliosRes.data ? portfolios : DEFAULT_SITE_DATA.portfolios,
      reviews,
      services: servicesRes.data ? services : DEFAULT_SITE_DATA.services,
    };
  } catch (err) {
    console.warn("Falling back to local site bundle:", err);
    return getLocalBundle();
  }
}

export async function saveConfig(config: SiteConfig): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from("site_settings")
      .upsert({ id: "main", data: config, updated_at: new Date().toISOString() });
    if (error) throw error;
    return;
  }

  const bundle = getLocalBundle();
  writeLocal(KEYS.bundle, { ...bundle, config });
}

export async function saveClients(clients: ClientItem[]): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { data: existing, error: fetchErr } = await supabase.from("clients").select("id");
    if (fetchErr) throw fetchErr;
    const keepIds = new Set(clients.map((c) => c.id));
    const toDelete = (existing ?? []).map((r) => r.id).filter((id) => !keepIds.has(id));
    if (toDelete.length) {
      const { error: delErr } = await supabase.from("clients").delete().in("id", toDelete);
      if (delErr) throw delErr;
    }
    if (clients.length) {
      const { error } = await supabase.from("clients").upsert(
        clients.map((c, idx) => ({
          id: c.id,
          name: c.name,
          sector: c.sector,
          logo_url: c.logoUrl,
          visible: c.visible,
          sort_order: idx + 1,
        }))
      );
      if (error) throw error;
    }
    return;
  }

  const bundle = getLocalBundle();
  writeLocal(KEYS.bundle, { ...bundle, clients });
}

export async function savePortfolios(portfolios: PortfolioItem[]): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { data: existing, error: fetchErr } = await supabase.from("portfolios").select("id");
    if (fetchErr) throw fetchErr;
    const keepIds = new Set(portfolios.map((p) => p.id));
    const toDelete = (existing ?? []).map((r) => r.id).filter((id) => !keepIds.has(id));
    if (toDelete.length) {
      const { error: delErr } = await supabase.from("portfolios").delete().in("id", toDelete);
      if (delErr) throw delErr;
    }
    if (portfolios.length) {
      const { error } = await supabase.from("portfolios").upsert(
        portfolios.map((p, idx) => ({
          id: p.id,
          title: p.title,
          category: p.category,
          image_url: p.imageUrl,
          gallery_urls: p.galleryUrls ?? [],
          description: p.description,
          dimensions: p.dimensions ?? "",
          material: p.material ?? "",
          location_area: p.locationArea ?? "",
          placement: p.placement ?? "both",
          frame_shape: p.frameShape ?? "auto",
          is_featured: p.isFeatured,
          visible: p.visible,
          sort_order: idx + 1,
          created_at: p.createdAt,
        }))
      );
      if (error) throw error;
    }
    return;
  }

  const bundle = getLocalBundle();
  writeLocal(KEYS.bundle, { ...bundle, portfolios });
}

export async function saveReviews(reviews: ReviewItem[]): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { data: existing, error: fetchErr } = await supabase.from("reviews").select("id");
    if (fetchErr) throw fetchErr;
    const keepIds = new Set(reviews.map((r) => r.id));
    const toDelete = (existing ?? []).map((r) => r.id).filter((id) => !keepIds.has(id));
    if (toDelete.length) {
      const { error: delErr } = await supabase.from("reviews").delete().in("id", toDelete);
      if (delErr) throw delErr;
    }
    if (reviews.length) {
      const { error } = await supabase.from("reviews").upsert(
        reviews.map((r) => ({
          id: r.id,
          author: r.author,
          role_or_company: r.roleOrCompany,
          rating: r.rating,
          comment: r.comment,
          source: r.source,
          date_label: r.dateLabel,
          visible: r.visible,
          created_at: r.createdAt,
        }))
      );
      if (error) throw error;
    }
    return;
  }

  const bundle = getLocalBundle();
  writeLocal(KEYS.bundle, { ...bundle, reviews });
}

export async function saveServices(services: ServiceItem[]): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { data: existing, error: fetchErr } = await supabase.from("services").select("id");
    if (fetchErr) throw fetchErr;
    const keepIds = new Set(services.map((s) => s.id));
    const toDelete = (existing ?? []).map((r) => r.id).filter((id) => !keepIds.has(id));
    if (toDelete.length) {
      const { error: delErr } = await supabase.from("services").delete().in("id", toDelete);
      if (delErr) throw delErr;
    }
    if (services.length) {
      const { error } = await supabase.from("services").upsert(
        services.map((s, idx) => ({
          id: s.id,
          title: s.title,
          description: s.description,
          icon_name: s.iconName,
          items: s.items,
          is_featured: s.isFeatured,
          seasonal_tag: s.seasonalTag || null,
          visible: s.visible,
          sort_order: idx + 1,
        }))
      );
      if (error) throw error;
    }
    return;
  }

  const bundle = getLocalBundle();
  writeLocal(KEYS.bundle, { ...bundle, services });
}

export async function uploadMediaFile(file: File, folder: "portfolio" | "clients"): Promise<string> {
  if (isSupabaseConfigured && supabase) {
    const ext = file.name.split(".").pop()?.toLowerCase() || "png";
    const filePath = `${folder}/${uid("img")}.${ext}`;
    const { error } = await supabase.storage.from("media").upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });
    if (error) throw error;
    const { data } = supabase.storage.from("media").getPublicUrl(filePath);
    return data.publicUrl;
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const maxDim = folder === "clients" ? 400 : 1200;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(String(reader.result));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const mime = file.type === "image/png" && folder === "clients" ? "image/png" : "image/webp";
        resolve(canvas.toDataURL(mime, 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

// Inquiries
export async function loadInquiries(): Promise<InquiryItem[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("inquiries")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      phone: r.phone ?? "",
      email: r.email ?? "",
      service: r.service ?? "",
      message: r.message,
      status: (r.status as InquiryStatus) ?? "New",
      createdAt: r.created_at,
    }));
  }
  return readLocal<InquiryItem[]>(KEYS.inquiries, []);
}

export async function createInquiry(
  input: Omit<InquiryItem, "id" | "status" | "createdAt">
): Promise<InquiryItem> {
  const item: InquiryItem = {
    ...input,
    id: uid("inq"),
    status: "New",
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from("inquiries").insert({
      id: item.id,
      name: item.name,
      phone: item.phone,
      email: item.email,
      service: item.service,
      message: item.message,
      status: item.status,
      created_at: item.createdAt,
    });
    if (error) throw error;
    return item;
  }

  const local = readLocal<InquiryItem[]>(KEYS.inquiries, []);
  writeLocal(KEYS.inquiries, [item, ...local]);
  return item;
}

export async function updateInquiryStatus(id: string, status: InquiryStatus): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from("inquiries").update({ status }).eq("id", id);
    if (error) throw error;
    return;
  }

  const local = readLocal<InquiryItem[]>(KEYS.inquiries, []);
  writeLocal(
    KEYS.inquiries,
    local.map((i) => (i.id === id ? { ...i, status } : i))
  );
}

export async function deleteInquiry(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from("inquiries").delete().eq("id", id);
    if (error) throw error;
    return;
  }

  const local = readLocal<InquiryItem[]>(KEYS.inquiries, []);
  writeLocal(
    KEYS.inquiries,
    local.filter((i) => i.id !== id)
  );
}

// Analytics
export async function trackAnalyticsEvent(
  eventType: AnalyticsEventType,
  path: string,
  label?: string
): Promise<void> {
  if (path.startsWith("/admin")) return;

  const evt: AnalyticsEvent = {
    id: uid("evt"),
    eventType,
    path,
    label,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    await supabase.from("analytics_events").insert({
      id: evt.id,
      event_type: evt.eventType,
      path: evt.path,
      label: evt.label ?? null,
      created_at: evt.createdAt,
    });
    return;
  }

  const local = readLocal<AnalyticsEvent[]>(KEYS.analytics, []);
  writeLocal(KEYS.analytics, [evt, ...local].slice(0, 1000));
}

export async function loadAnalyticsEvents(): Promise<AnalyticsEvent[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("analytics_events")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000);
    if (error) throw error;
    return (data ?? []).map((r) => ({
      id: r.id,
      eventType: r.event_type as AnalyticsEventType,
      path: r.path,
      label: r.label ?? undefined,
      createdAt: r.created_at,
    }));
  }
  return readLocal<AnalyticsEvent[]>(KEYS.analytics, []);
}

// ==========================================
// Supabase OAuth & Email Auth + Admin Allowlist
// ==========================================
export interface AdminAuthCheckResult {
  status: "authorized" | "unauthorized" | "unauthenticated";
  email?: string;
  displayName?: string;
}

export async function checkCurrentAdminSession(): Promise<AdminAuthCheckResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { status: "unauthenticated" };
  }

  const { data: userRes, error: userErr } = await supabase.auth.getUser();
  if (userErr || !userRes.user) {
    return { status: "unauthenticated" };
  }

  const user = userRes.user;
  const userEmail = (user.email ?? "").trim().toLowerCase();
  const metaName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    "";

  const { data: adminRow, error: adminErr } = await supabase
    .from("admin_users")
    .select("email, display_name, user_id")
    .ilike("email", userEmail)
    .maybeSingle();

  if (adminErr || !adminRow) {
    return {
      status: "unauthorized",
      email: user.email ?? "",
      displayName: metaName,
    };
  }

  // Link user_id and last_login_at on first OAuth sign-in
  await supabase
    .from("admin_users")
    .update({
      user_id: user.id,
      display_name: metaName || adminRow.display_name || "",
      last_login_at: new Date().toISOString(),
    })
    .eq("email", adminRow.email);

  return {
    status: "authorized",
    email: adminRow.email,
    displayName: metaName || adminRow.display_name || adminRow.email,
  };
}

export async function signInAdminWithGoogle(): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/admin`,
    },
  });
  if (error) throw error;
}

export async function signInAdminWithPassword(email: string, password: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw error;
}

export async function sendAdminMagicLink(email: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim(),
    options: { emailRedirectTo: `${window.location.origin}/admin` },
  });
  if (error) throw error;
}

export async function signOutAdmin(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function loadAdminUsers(): Promise<AdminUserItem[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from("admin_users")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    email: r.email,
    userId: r.user_id,
    displayName: r.display_name ?? "",
    role: r.role ?? "admin",
    lastLoginAt: r.last_login_at,
    createdAt: r.created_at,
  }));
}

export async function addAdminUser(email: string, displayName = ""): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const cleanEmail = email.trim().toLowerCase();
  const { error } = await supabase.from("admin_users").upsert({
    email: cleanEmail,
    display_name: displayName.trim(),
    role: "admin",
  });
  if (error) throw error;
}

export async function removeAdminUser(email: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from("admin_users").delete().eq("email", email);
  if (error) throw error;
}

// Local Mode PIN fallback (only used when VITE_SUPABASE_* env vars are absent)
export async function verifyLocalPin(pin: string): Promise<boolean> {
  const savedPin = readLocal<string>(KEYS.pin, DEFAULT_ADMIN_PIN);
  return pin === savedPin;
}

export async function updateLocalPin(currentPin: string, newPin: string): Promise<boolean> {
  if (newPin.trim().length < 4) return false;
  const savedPin = readLocal<string>(KEYS.pin, DEFAULT_ADMIN_PIN);
  if (currentPin !== savedPin) return false;
  writeLocal(KEYS.pin, newPin.trim());
  return true;
}

export async function importSiteBundle(bundle: SiteDataBundle): Promise<void> {
  await Promise.all([
    saveConfig(mergeConfig(bundle.config)),
    saveClients(bundle.clients ?? []),
    savePortfolios(bundle.portfolios ?? []),
    saveReviews(bundle.reviews ?? []),
    saveServices(bundle.services ?? []),
  ]);
}
