import { useMemo, useState } from "react";
import { ArrowRight, Images, Maximize2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PortfolioLightbox } from "./PortfolioLightbox";
import { useSiteData } from "@/context/SiteDataContext";
import { handleImageFallback } from "@/lib/contactHelpers";
import type { PortfolioFrameShape, PortfolioItem } from "@/types/cms";

interface PortfolioShowcaseProps {
  featuredOnly?: boolean;
  showHeader?: boolean;
}

const IMAGE_SHAPE_CLASSES: Record<PortfolioFrameShape, string> = {
  auto: "w-full h-auto block",
  standard: "w-full aspect-[4/3] object-cover block",
  landscape: "w-full aspect-[16/9] object-cover block",
  portrait: "w-full aspect-[3/4] object-cover block",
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

  const openLightbox = (item: PortfolioItem) => {
    setActiveItem(item);
    trackEvent("portfolio_view", location.pathname, item.title);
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
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 sm:gap-6">
            {filteredItems.map((item) => {
              const imgClass =
                IMAGE_SHAPE_CLASSES[item.frameShape ?? "auto"] ?? IMAGE_SHAPE_CLASSES.auto;
              const totalPhotos = 1 + (item.galleryUrls?.length ?? 0);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openLightbox(item)}
                  aria-label={`View ${item.title}`}
                  className="group relative mb-5 sm:mb-6 break-inside-avoid block w-full overflow-hidden rounded-2xl bg-muted text-left shadow-lux-md lux-card-interactive focus-visible:outline-primary"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    onError={handleImageFallback}
                    className={`${imgClass} img-frame-outline rounded-2xl transition-transform duration-300 group-hover:scale-[1.035]`}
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

      <PortfolioLightbox item={activeItem} onClose={() => setActiveItem(null)} />
    </section>
  );
};
