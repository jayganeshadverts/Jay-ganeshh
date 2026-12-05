import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";

const About = () => {
    const { t } = useTranslation();

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            {/* Background Elements */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl animate-float" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />
            </div>

            <Navigation />

            <main className="container mx-auto px-4 py-24 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="max-w-5xl mx-auto"
                >
                    <h1 className="text-5xl md:text-6xl font-bold mb-12 text-center bg-clip-text text-transparent bg-gradient-to-r from-primary via-white to-primary/60 text-glow">
                        {t("about_us")}
                    </h1>

                    <div className="grid gap-8 md:grid-cols-2 mb-20">
                        <motion.div
                            whileHover={{ scale: 1.02, rotateY: 5 }}
                            transition={{ type: "spring", stiffness: 300 }}
                        >
                            <Card className="h-full glass-card border-white/10 overflow-hidden">
                                <CardContent className="p-8">
                                    <h2 className="text-3xl font-bold mb-6 text-primary">Our Story</h2>
                                    <p className="text-muted-foreground leading-relaxed text-lg">
                                        Jai Ganesha Advertising has been a trusted name in the advertising and printing industry in Pune. Led by Ashutosh Gaware, we started with a vision to provide high-quality printing and design solutions that help businesses and individuals stand out.
                                    </p>
                                </CardContent>
                            </Card>
                        </motion.div>

                        <motion.div
                            whileHover={{ scale: 1.02, rotateY: -5 }}
                            transition={{ type: "spring", stiffness: 300 }}
                        >
                            <Card className="h-full glass-card border-white/10 overflow-hidden">
                                <CardContent className="p-8">
                                    <h2 className="text-3xl font-bold mb-6 text-accent">Our Mission</h2>
                                    <p className="text-muted-foreground leading-relaxed text-lg">
                                        To empower brands with superior advertising and printing solutions that combine creativity, precision, and speed. We strive to be the most trusted partner for all your printing and design needs in Kothrud, Pune.
                                    </p>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </div>

                    <section className="mb-16">
                        <h2 className="text-4xl font-bold mb-12 text-center">What We Offer</h2>
                        <div className="grid gap-6 md:grid-cols-3">
                            {[
                                { title: "Printing Services", desc: "High-quality flex, vinyl, and digital printing with vibrant colors and sharp details." },
                                { title: "Design Studio", desc: "Creative team for social media designs, invitation cards, logos, and branding materials." },
                                { title: "LED & Signage", desc: "Eye-catching LED boards, glow signs, and custom signage solutions for your business." }
                            ].map((item, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 }}
                                    whileHover={{ y: -10 }}
                                >
                                    <div className="p-8 rounded-2xl glass-card border border-white/5 hover:border-primary/30 transition-all duration-300 h-full">
                                        <h3 className="text-2xl font-bold mb-4 text-foreground">{item.title}</h3>
                                        <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </section>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
};

export default About;
