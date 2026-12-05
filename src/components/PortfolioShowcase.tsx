import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Images,
  Layers,
  MapPin,
  Maximize2,
  Ruler,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { useSiteData } from "@/context/SiteDataContext";
import { buildWhatsAppUrl } from "@/lib/contactHelpers";
import type { PortfolioFrameShape, PortfolioItem } from "@/types/cms";

interface PortfolioShowcaseProps {
  featuredOnly?: boolean;
  showHeader?: boolean;
}

const FRAME_CLASSES: Record<PortfolioFrameShape, string> = {
  standard: "aspect-[4/3]",
  landscape: "aspect-[16/10] sm:col-span-2 sm:aspect-[16/9]",
  portrait: "aspect-[3/4] sm:row-span-2 sm:aspect-auto sm:min-h-[420px] sm:h-full",
};

export const PortfolioShowcase = ({
  featuredOnly = false,
  showHeader = true,
}: PortfolioShowcaseProps) => {
  const { t } = useTranslation();
  const location = useLocation();
  const { data, trackEvent } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeItem, setActiveItem] = useState<PortfolioItem | null>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  const visibleItems = useMemo(
    () => data.portfolios.filter((item) => item.visible),
    [data.portfolios]
  );

  const displayPool = useMemo(() => {
    if (!featuredOnly) return visibleItems;
    const featured = visibleItems.filter((item) => item.isFeatured).slice(0, 6);
    return featured.length > 0 ? featured : visibleItems.slice(0, 6);
  }, [featuredOnly, visibleItems]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of visibleItems) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [visibleItems]);

  const filteredItems =
    !featuredOnly && selectedCategory !== "All"
      ? displayPool.filter((item) => item.category === selectedCategory)
      : displayPool;

  const activePhotos = useMemo(() => {
    if (!activeItem) return [];
    const list = [activeItem.imageUrl, ...(activeItem.galleryUrls ?? [])].filter(Boolean);
    return Array.from(new Set(list));
  }, [activeItem]);

  useEffect(() => {
    if (!activeItem || activePhotos.length <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setActivePhotoIdx((idx) => (idx + 1) % activePhotos.length);
      } else if (e.key === "ArrowLeft") {
        setActivePhotoIdx((idx) => (idx - 1 + activePhotos.length) % activePhotos.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeItem, activePhotos.length]);

  const openLightbox = (item: PortfolioItem) => {
    setActiveItem(item);
    setActivePhotoIdx(0);
    trackEvent("portfolio_view", location.pathname, item.title);
  };

  const buildSimilarWhatsAppUrl = (item: PortfolioItem) => {
    const specParts = [item.category, item.material, item.dimensions].filter(Boolean).join(", ");
    const msg = `Hello, I saw "${item.title}" (${specParts}) in your portfolio and would like a quote for something similar.`;
    return buildWhatsAppUrl(data.config.contact.whatsapp, msg);
  };

  return (
    <section id="portfolio" aria-labelledby="portfolio-heading" className="py-16 md:py-20 bg-background">
      <div className="container mx-auto">
        {showHeader && (
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
                {t("work.badge")}
              </p>
              <h2 id="portfolio-heading" className="text-3xl md:text-4xl font-bold text-foreground">
                {t("work.heading")}
              </h2>
              <p className="mt-2 text-base text-muted-foreground max-w-2xl">
                {t("work.subheading")}
              </p>
            </div>
            {featuredOnly && (
              <Button variant="outline" asChild className="group h-11 shrink-0 w-fit shadow-lux-sm lux-btn-pop">
                <Link to="/portfolio">
                  <span>{t("work.view_all")}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </Button>
            )}
          </div>
        )}

        {!featuredOnly && categoryCounts.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8" role="tablist" aria-label="Portfolio categories">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "All"}
              onClick={() => setSelectedCategory("All")}
              className={`h-10 rounded-full px-4 text-sm font-medium transition-all lux-btn-pop tabular-nums ${
                selectedCategory === "All"
                  ? "bg-primary text-primary-foreground shadow-lux-sm"
                  : "bg-background text-foreground shadow-lux-sm hover:bg-muted"
              }`}
            >
              {t("work.all_categories")} ({visibleItems.length})
            </button>
            {categoryCounts.map(([cat, count]) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(cat)}
                  className={`h-10 rounded-full px-4 text-sm font-medium transition-all lux-btn-pop tabular-nums ${
                    isSelected
                      ? "bg-primary text-primary-foreground shadow-lux-sm"
                      : "bg-background text-foreground shadow-lux-sm hover:bg-muted"
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
        )}

        {filteredItems.length === 0 ? (
          <div className="rounded-xl border border-border bg-muted/40 p-10 text-center text-muted-foreground">
            {t("work.empty")}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 grid-flow-dense">
            {filteredItems.map((item) => {
              const shapeClass = FRAME_CLASSES[item.frameShape ?? "standard"] ?? FRAME_CLASSES.standard;
              const totalPhotos = 1 + (item.galleryUrls?.length ?? 0);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openLightbox(item)}
                  aria-label={`View ${item.title}`}
                  className={`group relative w-full overflow-hidden rounded-2xl bg-muted text-left shadow-lux-md lux-card-interactive focus-visible:outline-primary ${shapeClass}`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover img-frame-outline rounded-2xl transition-transform duration-300 group-hover:scale-[1.04]"
                    loading="lazy"
                    decoding="async"
                  />

                  {totalPhotos > 1 && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm tabular-nums">
                      <Images className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{totalPhotos}</span>
                    </span>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-5">
                    <div className="flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <Badge className="mb-1.5 bg-primary text-primary-foreground border-0">
                          {item.category}
                        </Badge>
                        <p className="text-base font-semibold text-white leading-snug">{item.title}</p>
                        {(item.dimensions || item.material) && (
                          <p className="text-xs text-white/80 mt-1 truncate">
                            {[item.dimensions, item.material].filter(Boolean).join(" · ")}
                          </p>
                        )}
                      </div>
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-transform duration-200 group-hover:scale-105">
                        <Maximize2 className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={Boolean(activeItem)} onOpenChange={(open) => !open && setActiveItem(null)}>
        <DialogContent className="max-w-4xl p-4 sm:p-6 shadow-lux-lg overscroll-contain max-h-[92dvh] overflow-y-auto">
          {activeItem && (
            <>
              <DialogHeader className="text-left">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <Badge variant="secondary">{activeItem.category}</Badge>
                  {activePhotos.length > 1 && (
                    <span className="text-xs text-muted-foreground tabular-nums">
                      Photo {activePhotoIdx + 1} of {activePhotos.length}
                    </span>
                  )}
                </div>
                <DialogTitle className="text-xl sm:text-2xl">{activeItem.title}</DialogTitle>
                {activeItem.description && (
                  <DialogDescription className="text-sm leading-relaxed">
                    {activeItem.description}
                  </DialogDescription>
                )}
              </DialogHeader>

              <div className="relative mt-2 overflow-hidden rounded-xl border border-border bg-muted flex items-center justify-center min-h-[240px] max-h-[60dvh]">
                <img
                  src={activePhotos[activePhotoIdx] || activeItem.imageUrl}
                  alt={`${activeItem.title} — photo ${activePhotoIdx + 1}`}
                  className="max-h-[58dvh] w-auto object-contain"
                />

                {activePhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous photo"
                      onClick={() =>
                        setActivePhotoIdx((idx) => (idx - 1 + activePhotos.length) % activePhotos.length)
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next photo"
                      onClick={() => setActivePhotoIdx((idx) => (idx + 1) % activePhotos.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {activePhotos.length > 1 && (
                <div className="flex gap-2 overflow-x-auto py-1">
                  {activePhotos.map((src, idx) => (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      aria-label={`Select photo ${idx + 1}`}
                      className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                        idx === activePhotoIdx
                          ? "border-primary ring-2 ring-primary/30"
                          : "border-border opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {(activeItem.dimensions || activeItem.material || activeItem.locationArea) && (
                <div className="grid gap-2 sm:grid-cols-3 pt-1">
                  {activeItem.dimensions && (
                    <div className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/40 px-3 py-2.5">
                      <Ruler className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          {t("work.size_label")}
                        </p>
                        <p className="text-sm font-medium text-foreground truncate">
                          {activeItem.dimensions}
                        </p>
                      </div>
                    </div>
                  )}
                  {activeItem.material && (
                    <div className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/40 px-3 py-2.5">
                      <Layers className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          {t("work.material_label")}
                        </p>
                        <p className="text-sm font-medium text-foreground truncate">
                          {activeItem.material}
                        </p>
                      </div>
                    </div>
                  )}
                  {activeItem.locationArea && (
                    <div className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/40 px-3 py-2.5">
                      <MapPin className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          {t("work.area_label")}
                        </p>
                        <p className="text-sm font-medium text-foreground truncate">
                          {activeItem.locationArea}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-border">
                <Button asChild className="h-11 flex-1 bg-primary text-primary-foreground shadow-lux-sm lux-btn-pop">
                  <a
                    href={buildSimilarWhatsAppUrl(activeItem)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("whatsapp_click", location.pathname, `Portfolio Similar: ${activeItem.title}`)
                    }
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>{t("work.enquire_similar")}</span>
                  </a>
                </Button>

                <Button variant="outline" asChild className="h-11 flex-1 shadow-lux-sm lux-btn-pop">
                  <Link
                    to={`/contact?service=${encodeURIComponent(activeItem.category)}&project=${encodeURIComponent(activeItem.title)}`}
                    onClick={() => setActiveItem(null)}
                  >
                    <span>{t("work.request_quote")}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};
