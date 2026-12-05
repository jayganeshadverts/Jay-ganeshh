import { Card } from "@/components/ui/card";
import { Zap, Award, Clock, Wrench, DollarSign, Sparkles } from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Quick Turnaround",
    description: "We understand urgency. Get your prints and designs delivered quickly without compromising on quality.",
  },
  {
    icon: Award,
    title: "Superior Print Quality",
    description: "Experience vibrant colors, sharp details, and premium finishes that make your prints stand out.",
  },
  {
    icon: Clock,
    title: "Timely Delivery",
    description: "Our efficient process ensures that your orders are completed and delivered on time, every time.",
  },
  {
    icon: Wrench,
    title: "Custom Design Solutions",
    description: "From logos to invitation cards, we offer tailored design solutions that meet your unique needs.",
  },
  {
    icon: DollarSign,
    title: "Affordable Pricing",
    description: "Get top-quality printing and designs at budget-friendly rates, ensuring great value for your money.",
  },
  {
    icon: Sparkles,
    title: "Creative Expert Team",
    description: "Our experienced designers are dedicated to bringing your vision to life with attention to detail.",
  },
];

export const Features = () => {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h2 className="text-4xl font-bold mb-4 text-foreground">
            Your Trusted Advertising Partner
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            One-stop solution for all your printing and designing needs. We offer flex printing, LED boards, social media designs, and much more.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card 
                key={index}
                className="p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-border bg-card animate-in fade-in slide-in-from-bottom-4"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
