import { Award, Clock, DollarSign, MessageCircle, Palette, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";

export const Features = () => {
  const { t } = useTranslation();

  const features = [
    { icon: Zap, key: "turnaround" },
    { icon: Award, key: "quality" },
    { icon: Clock, key: "delivery" },
    { icon: Palette, key: "custom" },
    { icon: DollarSign, key: "pricing" },
    { icon: MessageCircle, key: "support" },
  ] as const;

  return (
    <section aria-labelledby="why-heading" className="py-16 md:py-20 bg-background">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 id="why-heading" className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            {t("why.heading")}
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            {t("why.subheading")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.key}
                className="group p-6 rounded-2xl bg-background shadow-lux-sm lux-card-interactive"
              >
                <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4 transition-all duration-200 group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-105">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {t(`why.items.${item.key}.title`)}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {t(`why.items.${item.key}.desc`)}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
