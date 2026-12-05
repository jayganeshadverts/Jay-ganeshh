import { Phone } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { useSiteData } from "@/context/SiteDataContext";
import { buildTelHref, buildWhatsAppUrl } from "@/lib/contactHelpers";

export function MobileActionBar() {
  const { t } = useTranslation();
  const location = useLocation();
  const { data, trackEvent } = useSiteData();

  if (location.pathname.startsWith("/admin")) return null;

  const { contact } = data.config;
  const telHref = buildTelHref(contact.whatsapp);
  const waHref = buildWhatsAppUrl(contact.whatsapp, contact.whatsappPrefill);

  return (
    <div
      className="sm:hidden fixed bottom-0 inset-x-0 z-30 px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none"
      role="region"
      aria-label="Quick contact actions"
    >
      <div className="pointer-events-auto mx-auto max-w-md rounded-full bg-background/95 backdrop-blur-md p-1.5 shadow-lux-lg grid grid-cols-2 gap-2">
        <a
          href={telHref}
          onClick={() => trackEvent("phone_click", location.pathname, "Mobile Sticky Call")}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-background text-sm font-semibold text-foreground lux-btn-pop"
        >
          <Phone className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>{t("nav.call_now")}</span>
        </a>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("whatsapp_click", location.pathname, "Mobile Sticky WhatsApp")}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-lux-sm lux-btn-pop"
        >
          <WhatsAppIcon className="h-4 w-4" />
          <span>{t("nav.whatsapp")}</span>
        </a>
      </div>
    </div>
  );
}
