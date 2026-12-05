import { useState } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PortfolioLightbox } from "./PortfolioLightbox";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { useSiteData } from "@/context/SiteDataContext";
import { buildWhatsAppUrl } from "@/lib/contactHelpers";
import type { PortfolioFrameShape, PortfolioItem } from "@/types/cms";

const HERO_SHAPE_CLASSES: Record<PortfolioFrameShape, string> = {
  auto: "w-full h-auto block",
  standard: "w-full aspect-[4/3] object-cover block",
  landscape: "w-full aspect-[16/9] object-cover block",
  portrait: "w-full aspect-[3/4] object-cover block",
};

export const Hero = () => {
  const { t } = useTranslation();
  const { data, trackEvent } = useSiteData();
  const { config, portfolios } = data;
  const [activeItem, setActiveItem] = useState<PortfolioItem | null>(null);

  const showcaseItems = portfolios
    .filter((p) => {
      if (!p.visible) return false;
      if (p.placement) return p.placement === "hero" || p.placement === "both";
      return p.isFeatured;
    })
    .slice(0, 4);

  const whatsappUrl = buildWhatsAppUrl(config.contact.whatsapp, config.contact.whatsappPrefill);

  const openHeroItem = (item: PortfolioItem) => {
    setActiveItem(item);
    trackEvent("portfolio_view", "/", `Hero: ${item.title}`);
  };

  const renderShowcaseCard = (item: PortfolioItem, priority = false) => {
    const imgClass = HERO_SHAPE_CLASSES[item.frameShape ?? "auto"] ?? HERO_SHAPE_CLASSES.auto;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => openHeroItem(item)}
        aria-label={`View ${item.title}`}
        className="group relative block w-full overflow-hidden rounded-2xl bg-muted text-left shadow-lux-lg lux-card-interactive focus-visible:outline-primary"
      >
        <img
          src={item.imageUrl}
          alt={item.title}
          className={`${imgClass} img-frame-outline rounded-2xl transition-transform duration-300 group-hover:scale-[1.03]`}
          fetchPriority={priority ? "high" : "auto"}
          loading="eager"
          decoding="async"
        />
      </button>
    );
  };

  const colLeft = showcaseItems.length === 1 ? showcaseItems : showcaseItems.filter((_, i) => i === 0 || i === 3);
  const colRight = showcaseItems.length === 1 ? [] : showcaseItems.filter((_, i) => i === 1 || i === 2);

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="py-10 md:py-14 lg:py-16 bg-background"
    >
      <div className="container mx-auto">
        <div
          className={`grid items-center gap-10 lg:gap-12 ${
            showcaseItems.length > 0 ? "lg:grid-cols-12" : ""
          }`}
        >
          <div
            className={`flex flex-col items-start text-left ${
              showcaseItems.length > 0 ? "lg:col-span-6" : "max-w-2xl"
            }`}
          >
            <span className="lux-enter inline-flex items-center gap-1.5 rounded-full bg-background px-3.5 py-1.5 text-xs font-medium text-foreground shadow-lux-sm mb-5">
              <MapPin className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>{config.locationBadge}</span>
            </span>

            <h1
              id="hero-heading"
              className="lux-enter lux-delay-1 text-3xl sm:text-4xl md:text-5xl xl:text-[3.4rem] font-bold tracking-tight text-foreground leading-[1.12] mb-5 max-w-xl"
            >
              {config.heroTitle}{" "}
              <span className="text-primary">{config.heroHighlight}</span>
            </h1>

            <p className="lux-enter lux-delay-2 mb-8 max-w-xl text-base md:text-lg text-muted-foreground leading-relaxed">
              {config.heroDescription}
            </p>

            <div className="lux-enter lux-delay-3 flex w-full flex-col gap-3 sm:flex-row sm:w-auto">
              <Button
                asChild
                size="lg"
                className="group h-12 px-6 w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary/90 shadow-lux-md lux-btn-pop"
              >
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", "/", "Hero WhatsApp CTA")}
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>{t("hero.cta_whatsapp")}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </a>
              </Button>

              <Button
                variant="outline"
                size="lg"
                asChild
                className="h-12 px-6 w-full sm:w-auto bg-background shadow-lux-sm lux-btn-pop"
              >
                <Link to="/portfolio">{t("hero.cta_portfolio")}</Link>
              </Button>
            </div>
          </div>

          {showcaseItems.length > 0 && (
            <div className="lux-enter lux-delay-2 lg:col-span-6">
              {showcaseItems.length === 1 ? (
                <div className="w-full max-w-lg lg:ml-auto">
                  {renderShowcaseCard(showcaseItems[0], true)}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="flex flex-col gap-4">
                    {colLeft.map((item, idx) => renderShowcaseCard(item, idx === 0))}
                  </div>
                  <div className="flex flex-col gap-4">
                    {colRight.map((item) => renderShowcaseCard(item, false))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <PortfolioLightbox item={activeItem} onClose={() => setActiveItem(null)} />
    </section>
  );
};
