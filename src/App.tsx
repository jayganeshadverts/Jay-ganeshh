import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MobileActionBar } from "@/components/MobileActionBar";
import { SiteDataProvider, useSiteData } from "@/context/SiteDataContext";
import Index from "./pages/Index";
import About from "./pages/About";
import Services from "./pages/Services";
import Portfolio from "./pages/Portfolio";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

const Admin = lazy(() => import("./pages/Admin"));

const queryClient = new QueryClient();

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void> };
};

const ROUTE_TITLES: Record<string, string> = {
  "/": "Jay Ganesh Advertising — Flex Printing, LED Boards & Design in Kothrud, Pune",
  "/about": "About Us — Jay Ganesh Advertising | Kothrud, Pune",
  "/services": "Services — Flex Printing, LED Sign Boards & Design | Jay Ganesh Advertising",
  "/portfolio": "Portfolio — Recent Flex Banners & Signage Work | Jay Ganesh Advertising",
  "/contact": "Contact & Get a Quote — Jay Ganesh Advertising | Kothrud, Pune",
  "/admin": "Admin Dashboard — Jay Ganesh Advertising",
};

function focusMainContent() {
  const main = document.getElementById("main-content");
  if (main) {
    main.focus({ preventScroll: true });
  }
}

function AppRoutes() {
  const location = useLocation();
  const { trackEvent } = useSiteData();
  const [displayLocation, setDisplayLocation] = useState(location);
  const isInitialMount = useRef(true);

  useEffect(() => {
    document.title =
      ROUTE_TITLES[location.pathname] ?? "Page Not Found — Jay Ganesh Advertising";
    trackEvent("page_view", location.pathname);
  }, [location.pathname, trackEvent]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      setDisplayLocation(location);
      return;
    }

    if (location.pathname === displayLocation.pathname && location.search === displayLocation.search) {
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as ViewTransitionDoc;

    if (!doc.startViewTransition || prefersReduced) {
      setDisplayLocation(location);
      window.scrollTo(0, 0);
      requestAnimationFrame(focusMainContent);
      return;
    }

    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        setDisplayLocation(location);
      });
      window.scrollTo(0, 0);
    });

    transition.finished.finally(() => {
      focusMainContent();
    });
  }, [location, displayLocation.pathname, displayLocation.search]);

  return (
    <>
      <Routes location={displayLocation}>
        <Route path="/" element={<Index />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/contact" element={<Contact />} />
        <Route
          path="/admin"
          element={
            <Suspense
              fallback={
                <div className="min-h-dvh flex items-center justify-center text-sm text-muted-foreground">
                  Loading admin dashboard...
                </div>
              }
            >
              <Admin />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <MobileActionBar />
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <SiteDataProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner position="top-right" />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
        <SpeedInsights />
      </TooltipProvider>
    </SiteDataProvider>
  </QueryClientProvider>
);

export default App;
