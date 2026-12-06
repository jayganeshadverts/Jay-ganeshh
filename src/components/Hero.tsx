import { ArrowRight, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { DEFAULT_SITE_DATA } from "@/data/defaultSiteData";
import { useSiteData } from "@/context/SiteDataContext";
import { buildWhatsAppUrl, handleImageFallback } from "@/lib/contactHelpers";

export const Hero = () => {
  const { t } = useTranslation();
  const { data, trackEvent } = useSiteData();
  const { config } = data;

  const showcaseItems = config.heroShowcase ?? DEFAULT_SITE_DATA.config.heroShowcase!;
  const whatsappUrl = buildWhatsAppUrl(config.contact.whatsapp, config.contact.whatsappPrefill);

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="py-12 md:py-16 lg:py-20 bg-background"
    >
      <div className="container mx-auto">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <span className="lux-enter inline-flex items-center gap-1.5 rounded-full bg-background px-3.5 py-1.5 text-xs font-medium text-foreground shadow-lux-sm mb-6">
              <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>{config.locationBadge}</span>
            </span>

            <h1
              id="hero-heading"
              className="lux-enter lux-delay-1 text-3xl sm:text-4xl md:text-5xl xl:text-6xl font-bold tracking-tight text-foreground leading-[1.12] mb-5"
            >
              {config.heroTitle}{" "}
              <span className="text-primary">{config.heroHighlight}</span>
            </h1>

            <p className="lux-enter lux-delay-2 mb-8 max-w-xl text-base md:text-lg text-muted-foreground leading-relaxed">
              {config.heroDescription}
            </p>

            <div className="lux-enter lux-delay-3 flex w-full flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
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

          <div className="lux-enter lux-delay-2 grid grid-cols-2 gap-4 sm:gap-5">
            {showcaseItems[0] && (
              <Link
                to="/portfolio"
                onClick={() => trackEvent("portfolio_view", "/", showcaseItems[0].title)}
                className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-muted shadow-lux-lg lux-card-interactive"
              >
                  <img
                    src={showcaseItems[0].imageUrl}
                    alt={showcaseItems[0].title}
                    onError={handleImageFallback}
                    className="h-full w-full object-cover img-frame-outline rounded-2xl transition-transform duration-300 group-hover:scale-[1.035]"
                    fetchPriority="high"
                    decoding="async"
                  />
              </Link>
            )}

            <div className="grid grid-rows-2 gap-4 sm:gap-5">
              {showcaseItems.slice(1, 3).map((item, idx) => (
                <Link
                  key={`${item.imageUrl}-${idx}`}
                  to="/portfolio"
                  onClick={() => trackEvent("portfolio_view", "/", item.title)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted shadow-lux-md lux-card-interactive"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    onError={handleImageFallback}
                    className="h-full w-full object-cover img-frame-outline rounded-2xl transition-transform duration-300 group-hover:scale-[1.035]"
                    loading="eager"
                    decoding="async"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
