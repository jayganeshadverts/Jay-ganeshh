import { Facebook, Instagram, Lock, Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { useSiteData } from "@/context/SiteDataContext";
import { buildWhatsAppUrl } from "@/lib/contactHelpers";
import brandLogo from "@/assets/brand-logo.png";

export const Footer = () => {
  const { t } = useTranslation();
  const { data } = useSiteData();
  const { config, services } = data;
  const { contact } = config;

  const visibleServices = services.filter((s) => s.visible).slice(0, 6);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-background pt-14 pb-24 sm:py-14">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-3">
            <Link to="/" className="inline-block">
              <img
                src={brandLogo}
                alt={config.brandName}
                className="h-12 w-auto object-contain"
                loading="lazy"
                decoding="async"
              />
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {config.tagline}. {contact.address}.
            </p>
            {contact.hours && (
              <p className="text-xs text-muted-foreground">{contact.hours}</p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4">
              {t("footer.services_col")}
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              {visibleServices.map((svc) => (
                <li key={svc.id}>
                  <Link
                    to="/services"
                    className="hover:text-primary transition-colors"
                  >
                    {svc.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4">
              {t("footer.company_col")}
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link to="/" className="hover:text-primary transition-colors">
                  {t("nav.home")}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-primary transition-colors">
                  {t("nav.about")}
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-primary transition-colors">
                  {t("nav.services")}
                </Link>
              </li>
              <li>
                <Link to="/portfolio" className="hover:text-primary transition-colors">
                  {t("nav.portfolio")}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-primary transition-colors">
                  {t("nav.contact")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4">
              {t("footer.connect_col")}
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <a
                  href={buildWhatsAppUrl(contact.whatsapp, contact.whatsappPrefill)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-primary transition-colors"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>{t("nav.whatsapp")}</span>
                </a>
              </li>
              {contact.instagramUrl && (
                <li>
                  <a
                    href={contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-primary transition-colors"
                  >
                    <Instagram className="h-4 w-4" aria-hidden="true" />
                    <span>Instagram</span>
                  </a>
                </li>
              )}
              {contact.facebookUrl && (
                <li>
                  <a
                    href={contact.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-primary transition-colors"
                  >
                    <Facebook className="h-4 w-4" aria-hidden="true" />
                    <span>Facebook</span>
                  </a>
                </li>
              )}
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-2 hover:text-primary transition-colors break-all"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{contact.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>
            © {year} {config.brandName}. {t("footer.rights")}
          </p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("footer.staff_admin")}</span>
          </Link>
        </div>
      </div>
    </footer>
  );
};
