import { ArrowRight, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSiteData } from "@/context/SiteDataContext";
import { getServiceIcon } from "@/lib/iconMap";

interface ServicesSectionProps {
  featuredOnly?: boolean;
  showHeader?: boolean;
}

export const ServicesSection = ({
  featuredOnly = false,
  showHeader = true,
}: ServicesSectionProps) => {
  const { t } = useTranslation();
  const { data } = useSiteData();

  const visibleServices = data.services.filter((s) => s.visible);
  const items = featuredOnly ? visibleServices.slice(0, 6) : visibleServices;

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="py-16 md:py-20 bg-muted/40 border-y border-border"
    >
      <div className="container mx-auto">
        {showHeader && (
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
                {t("services_sec.badge")}
              </p>
              <h2 id="services-heading" className="text-3xl md:text-4xl font-bold text-foreground">
                {t("services_sec.heading")}
              </h2>
              <p className="mt-2 text-base text-muted-foreground max-w-2xl">
                {t("services_sec.subheading")}
              </p>
            </div>
            {featuredOnly && (
              <Button variant="outline" asChild className="group h-11 shrink-0 w-fit shadow-lux-sm lux-btn-pop">
                <Link to="/services">
                  <span>{t("services_sec.view_all")}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </Button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((service) => {
            const Icon = getServiceIcon(service.iconName);
            return (
              <Card
                key={service.id}
                className="group flex flex-col justify-between rounded-2xl bg-background shadow-lux-md lux-card-interactive"
              >
                <div>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 transition-all duration-200 group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-105">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      {service.seasonalTag && (
                        <Badge variant="secondary" className="bg-accent text-accent-foreground border-0">
                          {service.seasonalTag}
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="text-xl font-semibold text-foreground">
                      {service.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {service.description}
                    </p>
                    {service.items.length > 0 && (
                      <ul className="space-y-1.5 border-t border-border pt-3">
                        {service.items.map((sub, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-sm text-foreground/85">
                            <Check className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                            <span>{sub}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </div>

                <div className="px-6 pb-6 pt-2">
                  <Button variant="outline" asChild className="w-full h-10 shadow-lux-sm lux-btn-pop group/btn">
                    <Link to={`/contact?service=${encodeURIComponent(service.title)}`}>
                      <span>{t("services_sec.get_quote")}</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
