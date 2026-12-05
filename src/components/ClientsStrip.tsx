import { useTranslation } from "react-i18next";
import { useSiteData } from "@/context/SiteDataContext";

export const ClientsStrip = () => {
  const { t } = useTranslation();
  const { data } = useSiteData();
  const visibleClients = data.clients.filter((c) => c.visible);

  if (visibleClients.length === 0) return null;

  return (
    <section
      aria-labelledby="clients-heading"
      className="border-y border-border bg-muted/40 py-12 md:py-16"
    >
      <div className="container mx-auto">
        <div className="text-center mb-8 md:mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
            {t("clients.badge")}
          </p>
          <h2 id="clients-heading" className="text-2xl md:text-3xl font-bold text-foreground">
            {t("clients.heading")}
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {visibleClients.map((client) => (
            <div
              key={client.id}
              className="flex flex-col items-center justify-center rounded-xl border border-border bg-background p-5 text-center transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="h-14 w-full flex items-center justify-center mb-3">
                <img
                  src={client.logoUrl}
                  alt={`${client.name} logo`}
                  className="max-h-12 max-w-[130px] w-auto object-contain"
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
      </div>
    </section>
  );
};
