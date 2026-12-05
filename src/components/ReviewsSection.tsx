import { MessageSquareQuote, Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useSiteData } from "@/context/SiteDataContext";

export const ReviewsSection = () => {
  const { t } = useTranslation();
  const { data } = useSiteData();
  const visibleReviews = data.reviews.filter((r) => r.visible);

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

        {visibleReviews.length === 0 ? (
          <Card className="rounded-2xl bg-muted/40 shadow-lux-sm">
            <CardContent className="p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-2xl">
                <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <MessageSquareQuote className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">
                    {t("reviews.empty_title")}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {t("reviews.empty_desc")}
                  </p>
                </div>
              </div>
              <Button variant="outline" asChild className="h-11 shrink-0 w-fit shadow-lux-sm lux-btn-pop">
                <Link to="/contact">{t("contact_sec.badge")}</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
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
        )}
      </div>
    </section>
  );
};
