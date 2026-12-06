import { DEFAULT_ADMIN_PIN, DEFAULT_SITE_DATA } from "@/data/defaultSiteData";
import {
  cleanMultilineText,
  cleanPlainText,
  isSafeUrl,
  validateImageUpload,
  validateInquiryPayload,
  validatePinFormat,
} from "@/lib/validation";
import {
  getAdminSupabaseClient,
  getSessionAdminPin,
  isSupabaseConfigured,
  setSessionAdminPin,
  supabase,
  supabaseKey,
  supabaseUrl,
} from "@/lib/supabase";
import type {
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

function requireAdminClient() {
  const client = getAdminSupabaseClient();
  if (!client) throw new Error("Supabase not configured");
  return client;
}

export async function saveConfig(config: SiteConfig): Promise<void> {
  if (isSupabaseConfigured) {
    const admin = requireAdminClient();
    const { error } = await admin
      .from("site_settings")
      .upsert({ id: "main", data: config, updated_at: new Date().toISOString() });
    if (error) throw error;
    return;
  }

  const bundle = getLocalBundle();
  writeLocal(KEYS.bundle, { ...bundle, config });
}

export async function saveClients(clients: ClientItem[]): Promise<void> {
  if (isSupabaseConfigured) {
    const admin = requireAdminClient();
    const { data: existing, error: fetchErr } = await admin.from("clients").select("id");
    if (fetchErr) throw fetchErr;
    const keepIds = new Set(clients.map((c) => c.id));
    const toDelete = (existing ?? []).map((r) => r.id).filter((id) => !keepIds.has(id));
    if (toDelete.length) {
      const { error: delErr } = await admin.from("clients").delete().in("id", toDelete);
      if (delErr) throw delErr;
    }
    if (clients.length) {
      const { error } = await admin.from("clients").upsert(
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
  if (isSupabaseConfigured) {
    const admin = requireAdminClient();
    const { data: existing, error: fetchErr } = await admin.from("portfolios").select("id");
    if (fetchErr) throw fetchErr;
    const keepIds = new Set(portfolios.map((p) => p.id));
    const toDelete = (existing ?? []).map((r) => r.id).filter((id) => !keepIds.has(id));
    if (toDelete.length) {
      const { error: delErr } = await admin.from("portfolios").delete().in("id", toDelete);
      if (delErr) throw delErr;
    }
    if (portfolios.length) {
      const { error } = await admin.from("portfolios").upsert(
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
  if (isSupabaseConfigured) {
    const admin = requireAdminClient();
    const { data: existing, error: fetchErr } = await admin.from("reviews").select("id");
    if (fetchErr) throw fetchErr;
    const keepIds = new Set(reviews.map((r) => r.id));
    const toDelete = (existing ?? []).map((r) => r.id).filter((id) => !keepIds.has(id));
    if (toDelete.length) {
      const { error: delErr } = await admin.from("reviews").delete().in("id", toDelete);
      if (delErr) throw delErr;
    }
    if (reviews.length) {
      const { error } = await admin.from("reviews").upsert(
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
  if (isSupabaseConfigured) {
    const admin = requireAdminClient();
    const { data: existing, error: fetchErr } = await admin.from("services").select("id");
    if (fetchErr) throw fetchErr;
    const keepIds = new Set(services.map((s) => s.id));
    const toDelete = (existing ?? []).map((r) => r.id).filter((id) => !keepIds.has(id));
    if (toDelete.length) {
      const { error: delErr } = await admin.from("services").delete().in("id", toDelete);
      if (delErr) throw delErr;
    }
    if (services.length) {
      const { error } = await admin.from("services").upsert(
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
  const fileCheck = validateImageUpload(file);
  if (!fileCheck.valid) {
    throw new Error(fileCheck.error || "Invalid image file.");
  }

  if (isSupabaseConfigured) {
    const pin = getSessionAdminPin();
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);

    const res = await fetch(`${supabaseUrl}/functions/v1/admin-ops`, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        "x-admin-pin": pin,
      },
      body: fd,
    });
    const json = (await res.json()) as { publicUrl?: string; error?: string };
    if (!res.ok || !json.publicUrl) {
      throw new Error(json.error || "Upload failed");
    }
    return json.publicUrl;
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
  if (isSupabaseConfigured) {
    const admin = requireAdminClient();
    const { data, error } = await admin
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
  const checked = validateInquiryPayload(input);
  if (!checked.valid) {
    const firstMsg = Object.values(checked.errors)[0] || "Please check your inquiry details.";
    throw new Error(firstMsg);
  }

  const item: InquiryItem = {
    ...checked.sanitized,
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
  if (isSupabaseConfigured) {
    const admin = requireAdminClient();
    const { error } = await admin.from("inquiries").update({ status }).eq("id", id);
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
  if (isSupabaseConfigured) {
    const admin = requireAdminClient();
    const { error } = await admin.from("inquiries").delete().eq("id", id);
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
  if (isSupabaseConfigured) {
    const admin = requireAdminClient();
    const { data, error } = await admin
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

// Frictionless PIN-only Gate (backed by Supabase private.admin_security + Edge Function)
export async function verifyAdminPin(pin: string): Promise<boolean> {
  const cleanPin = pin.trim();
  if (!cleanPin) return false;

  if (isSupabaseConfigured) {
    const res = await fetch(`${supabaseUrl}/functions/v1/admin-ops`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        "x-admin-pin": cleanPin,
      },
      body: JSON.stringify({ action: "verify" }),
    });
    if (res.ok) {
      setSessionAdminPin(cleanPin);
      return true;
    }
    return false;
  }

  const savedPin = readLocal<string>(KEYS.pin, DEFAULT_ADMIN_PIN);
  const ok = cleanPin === savedPin;
  if (ok) setSessionAdminPin(cleanPin);
  return ok;
}

export async function updateAdminPin(currentPin: string, newPin: string): Promise<boolean> {
  const cleanCur = currentPin.trim();
  const pinCheck = validatePinFormat(newPin);
  if (!cleanCur || !pinCheck.valid) return false;
  const cleanNew = pinCheck.pin;

  if (isSupabaseConfigured) {
    const res = await fetch(`${supabaseUrl}/functions/v1/admin-ops`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        "x-admin-pin": cleanCur,
      },
      body: JSON.stringify({ action: "update_pin", newPin: cleanNew }),
    });
    if (res.ok) {
      setSessionAdminPin(cleanNew);
      return true;
    }
    return false;
  }

  const savedPin = readLocal<string>(KEYS.pin, DEFAULT_ADMIN_PIN);
  if (cleanCur !== savedPin) return false;
  writeLocal(KEYS.pin, cleanNew);
  setSessionAdminPin(cleanNew);
  return true;
}

export function lockAdminSession(): void {
  setSessionAdminPin("");
}

export function isAdminSessionActive(): boolean {
  return Boolean(getSessionAdminPin());
}

export async function importSiteBundle(bundle: SiteDataBundle): Promise<void> {
  const allowDataUrl = !isSupabaseConfigured;
  const cleanHero = (bundle.config?.heroShowcase ?? []).map((slot) => ({
    title: cleanPlainText(slot.title ?? "", 120),
    imageUrl: isSafeUrl(slot.imageUrl ?? "", { allowRelative: true, allowDataImage: allowDataUrl })
      ? slot.imageUrl
      : "",
  })) as SiteConfig["heroShowcase"];

  const safeConfig = mergeConfig({
    ...bundle.config,
    heroShowcase: cleanHero,
    contact: {
      ...bundle.config?.contact,
      instagramUrl: isSafeUrl(bundle.config?.contact?.instagramUrl ?? "", { allowRelative: false, allowEmpty: true })
        ? bundle.config?.contact?.instagramUrl ?? ""
        : "",
      facebookUrl: isSafeUrl(bundle.config?.contact?.facebookUrl ?? "", { allowRelative: false, allowEmpty: true })
        ? bundle.config?.contact?.facebookUrl ?? ""
        : "",
      mapsUrl: isSafeUrl(bundle.config?.contact?.mapsUrl ?? "", { allowRelative: false, allowEmpty: true })
        ? bundle.config?.contact?.mapsUrl ?? ""
        : "",
    },
  });

  const safePortfolios = (bundle.portfolios ?? [])
    .filter((p) => p && isSafeUrl(p.imageUrl ?? "", { allowRelative: true, allowDataImage: allowDataUrl }))
    .map((p) => ({
      ...p,
      title: cleanPlainText(p.title, 120),
      description: cleanMultilineText(p.description ?? "", 1200),
      galleryUrls: (p.galleryUrls ?? []).filter((u) =>
        isSafeUrl(u, { allowRelative: true, allowDataImage: allowDataUrl })
      ),
    }));

  const safeClients = (bundle.clients ?? [])
    .filter((c) => c && isSafeUrl(c.logoUrl ?? "", { allowRelative: true, allowDataImage: allowDataUrl }))
    .map((c) => ({
      ...c,
      name: cleanPlainText(c.name, 100),
      sector: cleanPlainText(c.sector ?? "", 60),
    }));

  await Promise.all([
    saveConfig(safeConfig),
    saveClients(safeClients),
    savePortfolios(safePortfolios),
    saveReviews(bundle.reviews ?? []),
    saveServices(bundle.services ?? []),
  ]);
}
