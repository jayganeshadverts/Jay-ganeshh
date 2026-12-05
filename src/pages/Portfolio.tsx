import { useTranslation } from "react-i18next";
import { Navigation } from "@/components/Navigation";
import { PortfolioShowcase } from "@/components/PortfolioShowcase";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";

const Portfolio = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground">
      <Navigation />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <section className="pt-12 pb-4 md:pt-14 bg-background">
          <div className="container mx-auto max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
              {t("work.badge")}
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-3">
              {t("nav.portfolio")}
            </h1>
            <p className="text-base md:text-lg text-muted-foreground">
              {t("work.subheading")}
            </p>
          </div>
        </section>

        <PortfolioShowcase featuredOnly={false} showHeader={false} />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Portfolio;
