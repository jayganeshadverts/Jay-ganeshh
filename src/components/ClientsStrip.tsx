import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useSiteData } from "@/context/SiteDataContext";
import { handleImageFallback } from "@/lib/contactHelpers";

export const ClientsStrip = () => {
  const { t } = useTranslation();
  const { data } = useSiteData();
  const [paused, setPaused] = useState(false);

  const visibleClients = data.clients.filter((c) => c.visible);
  if (visibleClients.length === 0) return null;

  const renderLogos = (isClone: boolean) => (
    <div
      className={`flex items-stretch gap-4 sm:gap-5 pr-4 sm:pr-5 ${isClone ? "marquee-clone" : ""}`}
      aria-hidden={isClone || undefined}
    >
      {visibleClients.map((client) => (
        <div
          key={`${isClone ? "clone" : "orig"}-${client.id}`}
          className="group flex w-44 sm:w-52 shrink-0 flex-col items-center justify-center rounded-xl bg-background p-5 text-center shadow-lux-sm transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="h-14 w-full flex items-center justify-center mb-3">
            <img
              src={client.logoUrl}
              alt={isClone ? "" : `${client.name} logo`}
              onError={handleImageFallback}
              className="max-h-12 max-w-[130px] w-auto object-contain opacity-85 transition-all duration-200 group-hover:opacity-100 group-hover:scale-105"
              loading="lazy"
              decoding="async"
            />
          </div>
          <p className="text-sm font-medium text-foreground leading-snug">{client.name}</p>
          {client.sector && (
            <p className="text-xs text-muted-foreground mt-0.5">{client.sector}</p>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <section
      aria-labelledby="clients-heading"
      className="border-y border-border bg-muted/40 py-14 md:py-16"
    >
      <div className="container mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
              {t("clients.badge")}
            </p>
            <h2 id="clients-heading" className="text-2xl md:text-3xl font-bold text-foreground">
              {t("clients.heading")}
            </h2>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPaused((prev) => !prev)}
            className="h-9 self-center sm:self-auto gap-1.5 shadow-lux-sm lux-btn-pop"
          >
            {paused ? (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Play</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            )}
          </Button>
        </div>

        <div className="marquee-viewport py-2">
          <div className="marquee-track" data-paused={paused}>
            {renderLogos(false)}
            {renderLogos(true)}
          </div>
        </div>
      </div>
    </section>
  );
};
