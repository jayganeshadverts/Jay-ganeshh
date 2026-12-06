import { useTranslation } from "react-i18next";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ClientsStrip } from "@/components/ClientsStrip";
import { ContactSection } from "@/components/ContactSection";
import { Card, CardContent } from "@/components/ui/card";
import { useSiteData } from "@/context/SiteDataContext";
import heroPrintingImg from "@/assets/hero-printing.jpg";

const About = () => {
  const { t } = useTranslation();
  const { data } = useSiteData();
  const { config } = data;

  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground">
      <Navigation />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <section className="py-12 md:py-16 border-b border-border bg-muted/30">
          <div className="container mx-auto grid gap-8 lg:grid-cols-2 items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
                {config.locationBadge}
              </p>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
                {t("nav.about")} — {config.brandName}
              </h1>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                {config.tagline}. {t("services_sec.subheading")}
              </p>
            </div>
            <div className="overflow-hidden rounded-2xl bg-muted aspect-[16/10] shadow-lux-lg">
              <img
                src={heroPrintingImg}
                alt="Large-format digital printing machine in action"
                className="h-full w-full object-cover img-frame-outline rounded-2xl"
                loading="eager"
                decoding="async"
              />
            </div>
          </div>
        </section>

        <section className="py-14 md:py-18 bg-background">
          <div className="container mx-auto grid gap-6 md:grid-cols-2">
            <Card className="rounded-2xl bg-background shadow-lux-md lux-card-interactive">
              <CardContent className="p-6 sm:p-8">
                <h2 className="text-2xl font-bold text-foreground mb-3">
                  {t("about.story_title")}
                </h2>
                <p className="text-muted-foreground leading-relaxed">{config.aboutStory}</p>
              </CardContent>
            </Card>
            <Card className="rounded-2xl bg-background shadow-lux-md lux-card-interactive">
              <CardContent className="p-6 sm:p-8">
                <h2 className="text-2xl font-bold text-foreground mb-3">
                  {t("about.mission_title")}
                </h2>
                <p className="text-muted-foreground leading-relaxed">{config.aboutMission}</p>
              </CardContent>
            </Card>
          </div>
        </section>

        <ClientsStrip />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default About;
