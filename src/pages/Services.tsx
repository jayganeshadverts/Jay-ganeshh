import { useTranslation } from "react-i18next";
import { Navigation } from "@/components/Navigation";
import { ServicesSection } from "@/components/ServicesSection";
import { Features } from "@/components/Features";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";

const Services = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground">
      <Navigation />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <section className="py-12 md:py-14 bg-background">
          <div className="container mx-auto max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
              {t("services_sec.badge")}
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-3">
              {t("services_sec.heading")}
            </h1>
            <p className="text-base md:text-lg text-muted-foreground">
              {t("services_sec.subheading")}
            </p>
          </div>
        </section>

        <ServicesSection featuredOnly={false} showHeader={false} />
        <Features />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Services;
