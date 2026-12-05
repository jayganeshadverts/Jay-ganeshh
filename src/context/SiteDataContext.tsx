import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DEFAULT_SITE_DATA } from "@/data/defaultSiteData";
import {
  loadSiteBundle,
  saveClients,
  saveConfig,
  savePortfolios,
  saveReviews,
  saveServices,
  trackAnalyticsEvent,
} from "@/lib/cmsStore";
import { initGoogleTag, sendGoogleTagEvent } from "@/lib/gtag";
import type {
  AnalyticsEventType,
  ClientItem,
  PortfolioItem,
  ReviewItem,
  ServiceItem,
  SiteConfig,
  SiteDataBundle,
} from "@/types/cms";

interface SiteDataContextValue {
  data: SiteDataBundle;
  loading: boolean;
  refresh: () => Promise<void>;
  updateConfig: (config: SiteConfig) => Promise<void>;
  updateClients: (clients: ClientItem[]) => Promise<void>;
  updatePortfolios: (portfolios: PortfolioItem[]) => Promise<void>;
  updateReviews: (reviews: ReviewItem[]) => Promise<void>;
  updateServices: (services: ServiceItem[]) => Promise<void>;
  trackEvent: (eventType: AnalyticsEventType, path: string, label?: string) => void;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SiteDataBundle>(DEFAULT_SITE_DATA);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const bundle = await loadSiteBundle();
      setData(bundle);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    initGoogleTag(data.config.googleTagId);
  }, [data.config.googleTagId]);

  const updateConfig = useCallback(async (config: SiteConfig) => {
    setData((prev) => ({ ...prev, config }));
    await saveConfig(config);
  }, []);

  const updateClients = useCallback(async (clients: ClientItem[]) => {
    setData((prev) => ({ ...prev, clients }));
    await saveClients(clients);
  }, []);

  const updatePortfolios = useCallback(async (portfolios: PortfolioItem[]) => {
    setData((prev) => ({ ...prev, portfolios }));
    await savePortfolios(portfolios);
  }, []);

  const updateReviews = useCallback(async (reviews: ReviewItem[]) => {
    setData((prev) => ({ ...prev, reviews }));
    await saveReviews(reviews);
  }, []);

  const updateServices = useCallback(async (services: ServiceItem[]) => {
    setData((prev) => ({ ...prev, services }));
    await saveServices(services);
  }, []);

  const trackEvent = useCallback((eventType: AnalyticsEventType, path: string, label?: string) => {
    void trackAnalyticsEvent(eventType, path, label);
    if (eventType !== "page_view") {
      sendGoogleTagEvent(eventType, { page_path: path, event_label: label });
    }
  }, []);

  return (
    <SiteDataContext.Provider
      value={{
        data,
        loading,
        refresh,
        updateConfig,
        updateClients,
        updatePortfolios,
        updateReviews,
        updateServices,
        trackEvent,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error("useSiteData must be used inside SiteDataProvider");
  return ctx;
}
