import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Layers, MapPin, Ruler } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { useSiteData } from "@/context/SiteDataContext";
import { buildWhatsAppUrl, handleImageFallback } from "@/lib/contactHelpers";
import type { PortfolioItem } from "@/types/cms";

interface PortfolioLightboxProps {
  item: PortfolioItem | null;
  onClose: () => void;
}

export function PortfolioLightbox({ item, onClose }: PortfolioLightboxProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const { data, trackEvent } = useSiteData();
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  useEffect(() => {
    setActivePhotoIdx(0);
  }, [item?.id]);

  const activePhotos = useMemo(() => {
    if (!item) return [];
    const list = [item.imageUrl, ...(item.galleryUrls ?? [])].filter(Boolean);
    return Array.from(new Set(list));
  }, [item]);

  useEffect(() => {
    if (!item || activePhotos.length <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setActivePhotoIdx((idx) => (idx + 1) % activePhotos.length);
      } else if (e.key === "ArrowLeft") {
        setActivePhotoIdx((idx) => (idx - 1 + activePhotos.length) % activePhotos.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [item, activePhotos.length]);

  const buildSimilarWhatsAppUrl = (target: PortfolioItem) => {
    const specParts = [target.category, target.material, target.dimensions].filter(Boolean).join(", ");
    const msg = `Hello, I saw "${target.title}" (${specParts}) on your website and would like a quote for something similar.`;
    return buildWhatsAppUrl(data.config.contact.whatsapp, msg);
  };

  return (
    <Dialog open={Boolean(item)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl p-4 sm:p-6 shadow-lux-lg overscroll-contain max-h-[92dvh] overflow-y-auto">
        {item && (
          <>
            <DialogHeader className="text-left">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <Badge variant="secondary">{item.category}</Badge>
                {activePhotos.length > 1 && (
                  <span className="text-xs text-muted-foreground tabular-nums">
                    Photo {activePhotoIdx + 1} of {activePhotos.length}
                  </span>
                )}
              </div>
              <DialogTitle className="text-xl sm:text-2xl">{item.title}</DialogTitle>
              {item.description && (
                <DialogDescription className="text-sm leading-relaxed">
                  {item.description}
                </DialogDescription>
              )}
            </DialogHeader>

            <div className="relative mt-2 overflow-hidden rounded-xl border border-border bg-muted flex items-center justify-center min-h-[240px] max-h-[60dvh]">
              <img
                src={activePhotos[activePhotoIdx] || item.imageUrl}
                alt={`${item.title} — photo ${activePhotoIdx + 1}`}
                onError={handleImageFallback}
                className="max-h-[58dvh] w-auto object-contain"
              />

              {activePhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setActivePhotoIdx((idx) => (idx - 1 + activePhotos.length) % activePhotos.length)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => setActivePhotoIdx((idx) => (idx + 1) % activePhotos.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {activePhotos.length > 1 && (
              <div className="flex gap-2 overflow-x-auto py-1">
                {activePhotos.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    aria-label={`Select photo ${idx + 1}`}
                    className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                      idx === activePhotoIdx
                        ? "border-primary ring-2 ring-primary/30"
                        : "border-border opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {(item.dimensions || item.material || item.locationArea) && (
              <div className="grid gap-2 sm:grid-cols-3 pt-1">
                {item.dimensions && (
                  <div className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/40 px-3 py-2.5">
                    <Ruler className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                        {t("work.size_label")}
                      </p>
                      <p className="text-sm font-medium text-foreground truncate">{item.dimensions}</p>
                    </div>
                  </div>
                )}
                {item.material && (
                  <div className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/40 px-3 py-2.5">
                    <Layers className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                        {t("work.material_label")}
                      </p>
                      <p className="text-sm font-medium text-foreground truncate">{item.material}</p>
                    </div>
                  </div>
                )}
                {item.locationArea && (
                  <div className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/40 px-3 py-2.5">
                    <MapPin className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                        {t("work.area_label")}
                      </p>
                      <p className="text-sm font-medium text-foreground truncate">{item.locationArea}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-border">
              <Button asChild className="h-11 flex-1 bg-primary text-primary-foreground shadow-lux-sm lux-btn-pop">
                <a
                  href={buildSimilarWhatsAppUrl(item)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("whatsapp_click", location.pathname, `Portfolio Similar: ${item.title}`)
                  }
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>{t("work.enquire_similar")}</span>
                </a>
              </Button>

              <Button variant="outline" asChild className="h-11 flex-1 shadow-lux-sm lux-btn-pop">
                <Link
                  to={`/contact?service=${encodeURIComponent(item.category)}&project=${encodeURIComponent(item.title)}`}
                  onClick={onClose}
                >
                  <span>{t("work.request_quote")}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
