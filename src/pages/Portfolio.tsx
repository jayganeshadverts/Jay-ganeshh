import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";

const portfolioItems = [
    { category: "Outdoor", title: "City Hoarding Campaign", image: "https://images.unsplash.com/photo-1563986768494-4dee46a38531?auto=format&fit=crop&q=80&w=800" },
    { category: "Branding", title: "Restaurant Menu Design", image: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=800" },
    { category: "Events", title: "Tech Conference Stall", image: "https://images.unsplash.com/photo-1540575467063-17e6fc8c62d8?auto=format&fit=crop&q=80&w=800" },
    { category: "Vehicle", title: "Fleet Branding", image: "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=800" },
    { category: "Signage", title: "3D LED Board", image: "https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&q=80&w=800" },
    { category: "Print", title: "Corporate Stationery", image: "https://images.unsplash.com/photo-1606166325683-e6deb697d301?auto=format&fit=crop&q=80&w=800" }
];

const Portfolio = () => {
    const { t } = useTranslation();

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            {/* Background Elements */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] md:w-[800px] md:h-[800px] bg-primary/5 rounded-full blur-3xl animate-float" />
            </div>

            <Navigation />

            <main className="container mx-auto px-4 py-20 md:py-24 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <h1 className="text-3xl md:text-5xl font-bold mb-12 md:mb-16 text-center bg-clip-text text-transparent bg-gradient-to-r from-primary via-white to-primary/60 text-glow">
                        {t("portfolio")}
                    </h1>

                    <div className="grid gap-6 md:gap-8 md:grid-cols-2 lg:grid-cols-3">
                        {portfolioItems.map((item, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ y: -10, rotateX: 5, scale: 1.02 }}
                                className="cursor-pointer perspective-1000"
                            >
                                <Card className="overflow-hidden glass-card border-white/10 h-full group">
                                    <CardContent className="p-0 relative aspect-[4/3] overflow-hidden">
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center text-white p-6 text-center translate-y-4 group-hover:translate-y-0">
                                            <span className="text-sm font-medium text-primary mb-2 uppercase tracking-wider">{item.category}</span>
                                            <h3 className="text-2xl font-bold mb-4">{item.title}</h3>
                                            <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-primary hover:text-white transition-colors">
                                                <ExternalLink className="w-5 h-5" />
                                            </div>
                                        </div>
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

export default Portfolio;
