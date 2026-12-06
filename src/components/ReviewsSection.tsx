import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useSiteData } from "@/context/SiteDataContext";

export const ReviewsSection = () => {
  const { t } = useTranslation();
  const { data } = useSiteData();
  const visibleReviews = data.reviews.filter((r) => r.visible);

  if (visibleReviews.length === 0) {
    return null;
  }

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="py-16 md:py-20 bg-background border-t border-border"
    >
      <div className="container mx-auto">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
            {t("reviews.badge")}
          </p>
          <h2 id="reviews-heading" className="text-3xl md:text-4xl font-bold text-foreground">
            {t("reviews.heading")}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleReviews.map((review) => (
            <Card
              key={review.id}
              className="rounded-2xl bg-background flex flex-col justify-between shadow-lux-md lux-card-interactive"
            >
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-4 w-4 ${
                          idx < review.rating
                            ? "fill-primary text-primary"
                            : "text-muted-foreground/30"
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <Badge variant="secondary" className="text-xs font-normal">
                    {review.source}
                  </Badge>
                </div>

                <p className="text-sm text-foreground leading-relaxed">
                  “{review.comment}”
                </p>

                <div className="border-t border-border pt-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{review.author}</p>
                    {review.roleOrCompany && (
                      <p className="text-xs text-muted-foreground">{review.roleOrCompany}</p>
                    )}
                  </div>
                  {review.dateLabel && (
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {review.dateLabel}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
