import { useTranslation } from "react-i18next";
import { Navigation } from "@/components/Navigation";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";

const Contact = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground">
      <Navigation />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <section className="py-10 md:py-12 bg-background">
          <div className="container mx-auto max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
              {t("contact_sec.badge")}
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground">
              {t("nav.contact")}
            </h1>
          </div>
        </section>
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Contact;
