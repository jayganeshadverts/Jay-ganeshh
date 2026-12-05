import { Navigation } from "@/components/Navigation";
import { Hero } from "@/components/Hero";
import { ClientsStrip } from "@/components/ClientsStrip";
import { PortfolioShowcase } from "@/components/PortfolioShowcase";
import { ServicesSection } from "@/components/ServicesSection";
import { Features } from "@/components/Features";
import { ReviewsSection } from "@/components/ReviewsSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground">
      <Navigation />
      <main id="main-content" className="flex-1">
        <Hero />
        <ClientsStrip />
        <PortfolioShowcase featuredOnly showHeader />
        <ServicesSection featuredOnly showHeader />
        <Features />
        <ReviewsSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
