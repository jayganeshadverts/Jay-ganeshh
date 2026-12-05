import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Printer, Image, Monitor, FileText, CreditCard, Palette, PartyPopper, Share2 } from "lucide-react";

const servicesList = [
    {
        icon: Printer,
        title: "Flex & Vinyl Printing",
        items: ["Flex Banners", "Vinyl Stickers", "Hoardings", "Shop Boards"]
    },
    {
        icon: Monitor,
        title: "LED Boards",
        items: ["LED Sign Boards", "Glow Sign Boards", "Digital Display Boards"]
    },
    {
        icon: Share2,
        title: "Social Media Designs",
        items: ["Post Designs", "Story Designs", "Brand Creatives", "Promotional Graphics"]
    },
    {
        icon: FileText,
        title: "Invitation Card Designing",
        items: ["Wedding Cards", "Anniversary Cards", "Housewarming Invites", "Inauguration Cards"]
    },
    {
        icon: PartyPopper,
        title: "Festival Packages",
        items: ["Ganpati Decorations", "Celebration Banners", "Birth Anniversary", "Tribute Designs"]
    },
    {
        icon: CreditCard,
        title: "Business Essentials",
        items: ["Logo Design", "Visiting Cards", "Menu Cards", "Brochures", "Standees"]
    },
    {
        icon: Palette,
        title: "Print Materials",
        items: ["Pamphlets", "Certificates", "Letterheads", "Bill Books", "ID Cards"]
    },
    {
        icon: Image,
        title: "Custom Designs",
        items: ["Banner Designs", "Poster Designs", "Event Backdrops", "Photo Editing"]
    }
];

const Services = () => {
    const { t } = useTranslation();

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            {/* Background Elements */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-1/4 left-0 w-[300px] h-[300px] md:w-[500px] md:h-[500px] bg-primary/5 rounded-full blur-3xl animate-float" />
                <div className="absolute bottom-1/4 right-0 w-[300px] h-[300px] md:w-[500px] md:h-[500px] bg-accent/5 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />
            </div>

            <Navigation />

            <main className="container mx-auto px-4 py-20 md:py-24 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <h1 className="text-3xl md:text-5xl font-bold mb-12 md:mb-16 text-center bg-clip-text text-transparent bg-gradient-to-r from-primary via-white to-primary/60 text-glow">
                        {t("services")}
                    </h1>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {servicesList.map((service, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ y: -10, rotateX: 5, scale: 1.02 }}
                                className="perspective-1000"
                            >
                                <Card className="h-full glass-card border-white/10 hover:border-primary/30 transition-all duration-300 group">
                                    <CardHeader>
                                        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors group-hover:scale-110 duration-300">
                                            <service.icon className="h-6 w-6 text-primary group-hover:text-white transition-colors" />
                                        </div>
                                        <CardTitle className="text-xl group-hover:text-primary transition-colors">{service.title}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ul className="space-y-2">
                                            {service.items.map((item, idx) => (
                                                <li key={idx} className="text-sm text-muted-foreground flex items-center group-hover:text-foreground/80 transition-colors">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-primary/50 mr-2 group-hover:bg-primary transition-colors" />
                                                    {item}
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
};

export default Services;
