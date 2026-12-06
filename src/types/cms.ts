export type InquiryStatus = "New" | "Quoted" | "In Progress" | "Done";

export interface PromoBannerConfig {
  enabled: boolean;
  text: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface ContactConfig {
  whatsapp: string;
  secondaryPhone: string;
  email: string;
  instagramHandle: string;
  instagramUrl: string;
  facebookUrl: string;
  address: string;
  mapsUrl: string;
  hours: string;
  whatsappPrefill: string;
}

export interface HeroShowcaseSlot {
  imageUrl: string;
  title: string;
}

export interface SiteConfig {
  brandName: string;
  tagline: string;
  locationBadge: string;
  heroTitle: string;
  heroHighlight: string;
  heroDescription: string;
  heroShowcase?: [HeroShowcaseSlot, HeroShowcaseSlot, HeroShowcaseSlot];
  aboutStory: string;
  aboutMission: string;
  googleTagId?: string;
  promoBanner: PromoBannerConfig;
  contact: ContactConfig;
}

export interface ClientItem {
  id: string;
  name: string;
  sector: string;
  logoUrl: string;
  visible: boolean;
  sortOrder: number;
}

export type PortfolioPlacement = "both" | "hero" | "portfolio";
export type PortfolioFrameShape = "auto" | "standard" | "landscape" | "portrait";

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  galleryUrls?: string[];
  description: string;
  dimensions?: string;
  material?: string;
  locationArea?: string;
  placement?: PortfolioPlacement;
  frameShape?: PortfolioFrameShape;
  isFeatured: boolean;
  visible: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  roleOrCompany: string;
  rating: number;
  comment: string;
  source: "Google" | "WhatsApp" | "Direct";
  dateLabel: string;
  visible: boolean;
  createdAt: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
  items: string[];
  isFeatured: boolean;
  seasonalTag?: string;
  visible: boolean;
  sortOrder: number;
}

export interface InquiryItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  service: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export type AnalyticsEventType =
  | "page_view"
  | "whatsapp_click"
  | "phone_click"
  | "email_click"
  | "portfolio_view"
  | "quote_submit";

export interface AnalyticsEvent {
  id: string;
  eventType: AnalyticsEventType;
  path: string;
  label?: string;
  createdAt: string;
}

export interface AdminUserItem {
  email: string;
  userId?: string | null;
  displayName: string;
  role: string;
  lastLoginAt?: string | null;
  createdAt: string;
}

export interface SiteDataBundle {
  config: SiteConfig;
  clients: ClientItem[];
  portfolios: PortfolioItem[];
  reviews: ReviewItem[];
  services: ServiceItem[];
}
