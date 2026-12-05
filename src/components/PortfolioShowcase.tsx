import { useState } from "react";
import { ArrowRight, Maximize2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSiteData } from "@/context/SiteDataContext";
import type { PortfolioItem } from "@/types/cms";

interface PortfolioShowcaseProps {
  featuredOnly?: boolean;
  showHeader?: boolean;
}

export const PortfolioShowcase = ({
  featuredOnly = false,
  showHeader = true,
}: PortfolioShowcaseProps) => {
  const { t } = useTranslation();
  const { data, trackEvent } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeItem, setActiveItem] = useState<PortfolioItem | null>(null);

  const visibleItems = data.portfolios.filter((item) => item.visible);
  const baseItems = featuredOnly
    ? visibleItems.filter((item) => item.isFeatured).slice(0, 6)
    : visibleItems;

  const displayPool = baseItems.length > 0 ? baseItems : visibleItems.slice(0, 6);

  const categories = ["All", ...Array.from(new Set(visibleItems.map((item) => item.category)))];

  const filteredItems =
    !featuredOnly && selectedCategory !== "All"
      ? displayPool.filter((item) => item.category === selectedCategory)
      : displayPool;

  const openLightbox = (item: PortfolioItem) => {
    setActiveItem(item);
    trackEvent("portfolio_view", featuredOnly ? "/" : "/portfolio", item.title);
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

        {!featuredOnly && categories.length > 1 && (
          <div className="flex flex-wrap gap-2 mb-8" role="tablist" aria-label="Portfolio categories">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(cat)}
                  className={`h-10 rounded-full px-4 text-sm font-medium transition-all lux-btn-pop ${
                    isSelected
                      ? "bg-primary text-primary-foreground shadow-lux-sm"
                      : "bg-background text-foreground shadow-lux-sm hover:bg-muted"
                  }`}
                >
                  {cat === "All" ? t("work.all_categories") : cat}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openLightbox(item)}
                aria-label={`View ${item.title}`}
                className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted text-left shadow-lux-md lux-card-interactive focus-visible:outline-primary"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover img-frame-outline rounded-2xl transition-transform duration-300 group-hover:scale-[1.04]"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-5">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <Badge className="mb-1.5 bg-primary text-primary-foreground border-0">
                        {item.category}
                      </Badge>
                      <p className="text-base font-semibold text-white leading-snug">{item.title}</p>
                    </div>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-transform duration-200 group-hover:scale-105">
                      <Maximize2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <Dialog open={Boolean(activeItem)} onOpenChange={(open) => !open && setActiveItem(null)}>
        <DialogContent className="max-w-3xl p-4 sm:p-6 shadow-lux-lg overscroll-contain">
          {activeItem && (
            <>
              <DialogHeader className="text-left">
                <div className="mb-1">
                  <Badge variant="secondary">{activeItem.category}</Badge>
                </div>
                <DialogTitle className="text-xl">{activeItem.title}</DialogTitle>
                {activeItem.description && (
                  <DialogDescription>{activeItem.description}</DialogDescription>
                )}
              </DialogHeader>
              <div className="mt-2 overflow-hidden rounded-lg border border-border bg-muted max-h-[70dvh] flex items-center justify-center">
                <img
                  src={activeItem.imageUrl}
                  alt={activeItem.title}
                  className="max-h-[68dvh] w-auto object-contain"
                />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};
