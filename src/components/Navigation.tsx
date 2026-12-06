import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Menu, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { LanguageSelector } from "./LanguageSelector";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { useSiteData } from "@/context/SiteDataContext";
import { buildWhatsAppUrl } from "@/lib/contactHelpers";
import brandLogo from "@/assets/brand-logo.png";

export const Navigation = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const { data, trackEvent } = useSiteData();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const { promoBanner, contact, brandName } = data.config;

  const links = [
    { href: "/", label: t("nav.home") },
    { href: "/about", label: t("nav.about") },
    { href: "/services", label: t("nav.services") },
    { href: "/portfolio", label: t("nav.portfolio") },
    { href: "/contact", label: t("nav.contact") },
  ];

  const whatsappUrl = buildWhatsAppUrl(contact.whatsapp, contact.whatsappPrefill);

  const handleWhatsAppClick = () => {
    trackEvent("whatsapp_click", location.pathname, "Header WhatsApp");
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {promoBanner.enabled && promoBanner.text && (
        <div className="bg-foreground text-background px-4 py-2 text-center text-xs sm:text-sm">
          <div className="container mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>{promoBanner.text}</span>
            {promoBanner.ctaLabel && promoBanner.ctaHref && (
              <a
                href={promoBanner.ctaHref}
                target={promoBanner.ctaHref.startsWith("http") ? "_blank" : undefined}
                rel={promoBanner.ctaHref.startsWith("http") ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-1 font-semibold text-primary underline underline-offset-4 hover:opacity-90"
              >
                {promoBanner.ctaLabel}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      )}

      <header
        className={`site-header-transition sticky top-0 z-40 border-b bg-background/95 backdrop-blur-md transition-shadow duration-200 ${
          scrolled ? "border-border/80 shadow-lux-sm" : "border-border"
        }`}
      >
        <div className="container mx-auto flex h-16 md:h-20 items-center justify-between gap-4">
          <Link
            to="/"
            aria-label={`${brandName} Home`}
            className="flex items-center gap-2 shrink-0 rounded-md focus-visible:outline-primary"
          >
            <img
              src={brandLogo}
              alt={brandName}
              className="h-10 md:h-12 w-auto object-contain"
              loading="eager"
              decoding="async"
            />
          </Link>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            {links.map((link) => {
              const isCurrent = location.pathname === link.href;
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors ${
                    isCurrent
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-foreground/80 hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <LanguageSelector />
            <Button variant="outline" asChild className="h-10 px-4 lux-btn-pop shadow-lux-sm">
              <Link to="/portfolio">{t("nav.our_portfolio")}</Link>
            </Button>
            <Button
              asChild
              className="h-10 px-4 bg-primary text-primary-foreground hover:bg-primary/90 shadow-lux-sm lux-btn-pop"
            >
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsAppClick}
                aria-label="Chat with us on WhatsApp"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>{t("nav.whatsapp")}</span>
              </a>
            </Button>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <LanguageSelector />
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-11 w-11"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[82dvw] max-w-sm overscroll-contain">
                <SheetHeader className="text-left pb-4 border-b border-border">
                  <SheetTitle className="text-base font-semibold">{brandName}</SheetTitle>
                </SheetHeader>
                <nav aria-label="Mobile Navigation" className="mt-6 flex flex-col gap-1">
                  {links.map((link) => {
                    const isCurrent = location.pathname === link.href;
                    return (
                      <Link
                        key={link.href}
                        to={link.href}
                        aria-current={isCurrent ? "page" : undefined}
                        onClick={() => setIsOpen(false)}
                        className={`flex h-11 items-center rounded-md px-3 text-base font-medium transition-colors ${
                          isCurrent
                            ? "bg-primary/10 text-primary font-semibold"
                            : "text-foreground hover:bg-muted"
                        }`}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                </nav>
                <div className="mt-6 flex flex-col gap-3 border-t border-border pt-6">
                  <Button variant="outline" asChild className="h-11 w-full">
                    <Link to="/portfolio" onClick={() => setIsOpen(false)}>
                      {t("nav.our_portfolio")}
                    </Link>
                  </Button>
                  <Button asChild className="h-11 w-full bg-primary text-primary-foreground">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        handleWhatsAppClick();
                        setIsOpen(false);
                      }}
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      <span>{t("hero.cta_whatsapp")}</span>
                    </a>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
};
