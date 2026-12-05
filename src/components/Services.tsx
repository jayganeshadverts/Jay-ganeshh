import { Card } from "@/components/ui/card";
import { Printer, Palette, Monitor, FileText, Image, PartyPopper } from "lucide-react";
import { motion } from "framer-motion";

const services = [
  {
    icon: Printer,
    title: "Flex & Vinyl Printing",
    description: "High-quality flex banners, vinyl stickers, hoardings, and shop boards for all your advertising needs.",
  },
  {
    icon: Monitor,
    title: "LED Boards",
    description: "Eye-catching LED sign boards, glow signs, and digital display boards to make your business shine.",
  },
  {
    icon: Palette,
    title: "Social Media Designs",
    description: "Creative and engaging social media posts, stories, and promotional graphics for your brand.",
  },
  {
    icon: FileText,
    title: "Invitation Cards",
    description: "Beautiful invitation card designs for weddings, anniversaries, housewarming, and inaugurations.",
  },
  {
    icon: PartyPopper,
    title: "Festival Packages",
    description: "Complete packages for Ganpati celebrations, birth anniversaries, tributes, and special occasions.",
  },
  {
    icon: Image,
    title: "Business Essentials",
    description: "Logo design, visiting cards, menu cards, brochures, standees, pamphlets, and more.",
  },
];

export const Services = () => {
  return (
    <section id="services" className="py-20 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-background via-background/90 to-background" />
        <div className="absolute top-1/3 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent"
          >
            Our Services
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-lg text-muted-foreground max-w-2xl mx-auto"
          >
            Comprehensive printing solutions tailored to meet your business needs
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -10, rotateX: 5, rotateY: 5, scale: 1.02 }}
                className="perspective-1000"
              >
                <Card className="p-6 h-full glass-card border-white/10 hover:border-primary/50 transition-colors duration-300 group">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors duration-300 group-hover:scale-110 transform">
                    <Icon className="h-7 w-7 text-primary group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground group-hover:text-primary transition-colors">{service.title}</h3>
                  <p className="text-muted-foreground group-hover:text-foreground/80 transition-colors leading-relaxed">{service.description}</p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
