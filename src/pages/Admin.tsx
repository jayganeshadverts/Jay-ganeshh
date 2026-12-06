import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Briefcase,
  Building2,
  ExternalLink,
  Image,
  Inbox,
  LogOut,
  MessageSquareQuote,
  QrCode,
  Settings,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { ClientsPanel } from "@/components/admin/ClientsPanel";
import { InquiriesPanel } from "@/components/admin/InquiriesPanel";
import { InsightsPanel } from "@/components/admin/InsightsPanel";
import { PortfolioPanel } from "@/components/admin/PortfolioPanel";
import { QrGeneratorPanel } from "@/components/admin/QrGeneratorPanel";
import { ReviewsPanel } from "@/components/admin/ReviewsPanel";
import { ServicesPanel } from "@/components/admin/ServicesPanel";
import { SiteSettingsPanel } from "@/components/admin/SiteSettingsPanel";
import {
  checkCurrentAdminSession,
  loadAnalyticsEvents,
  loadInquiries,
  signOutAdmin,
  type AdminAuthCheckResult,
} from "@/lib/cmsStore";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { AnalyticsEvent, InquiryItem } from "@/types/cms";
import brandMark from "@/assets/brand-mark.png";

type AdminTab =
  | "insights"
  | "inquiries"
  | "portfolio"
  | "clients"
  | "reviews"
  | "services"
  | "settings"
  | "qr";

const LOCAL_SESSION_KEY = "jga_admin_unlocked_v1";

const TABS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "insights", label: "Insights", icon: BarChart3 },
  { id: "inquiries", label: "Inquiries", icon: Inbox },
  { id: "portfolio", label: "Portfolio", icon: Image },
  { id: "clients", label: "Clients", icon: Building2 },
  { id: "reviews", label: "Reviews", icon: MessageSquareQuote },
  { id: "services", label: "Services", icon: Briefcase },
  { id: "settings", label: "Site & Contact", icon: Settings },
  { id: "qr", label: "Counter QR", icon: QrCode },
];

const Admin = () => {
  const [localUnlocked, setLocalUnlocked] = useState(
    () => !isSupabaseConfigured && sessionStorage.getItem(LOCAL_SESSION_KEY) === "true"
  );
  const [authState, setAuthState] = useState<AdminAuthCheckResult>({ status: "unauthenticated" });
  const [checkingAuth, setCheckingAuth] = useState(isSupabaseConfigured);
  const [activeTab, setActiveTab] = useState<AdminTab>("insights");
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const verifyAuth = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setCheckingAuth(false);
      return;
    }
    setCheckingAuth(true);
    try {
      const result = await checkCurrentAdminSession();
      setAuthState(result);
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  useEffect(() => {
    void verifyAuth();
    if (!isSupabaseConfigured || !supabase) return;

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "SIGNED_OUT") {
        void verifyAuth();
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [verifyAuth]);

  const isUnlocked = isSupabaseConfigured ? authState.status === "authorized" : localUnlocked;

  const loadDashboardFeeds = useCallback(async () => {
    setRefreshing(true);
    try {
      const [evts, inqs] = await Promise.all([loadAnalyticsEvents(), loadInquiries()]);
      setEvents(evts);
      setInquiries(inqs);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (isUnlocked) {
      void loadDashboardFeeds();
    }
  }, [isUnlocked, loadDashboardFeeds]);

  const handleLocalUnlock = () => {
    sessionStorage.setItem(LOCAL_SESSION_KEY, "true");
    setLocalUnlocked(true);
  };

  const handleSignOut = async () => {
    if (isSupabaseConfigured) {
      await signOutAdmin();
      setAuthState({ status: "unauthenticated" });
    } else {
      sessionStorage.removeItem(LOCAL_SESSION_KEY);
      setLocalUnlocked(false);
    }
  };

  if (!isUnlocked) {
    return (
      <AdminLogin
        authState={authState}
        checkingAuth={checkingAuth}
        onLocalUnlock={handleLocalUnlock}
        onSignedIn={verifyAuth}
      />
    );
  }

  const newInquiryCount = inquiries.filter((i) => i.status === "New").length;

  return (
    <div className="min-h-dvh bg-muted/30 text-foreground flex flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="container mx-auto flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img src={brandMark} alt="" className="h-8 w-8 object-contain" />
            <div>
              <p className="text-sm font-bold leading-none">Jay Ganesh Admin</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isSupabaseConfigured ? authState.email : "Local Browser Mode"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild className="h-9">
              <Link to="/" target="_blank" rel="noopener noreferrer">
                <span>View Site</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleSignOut} className="h-9">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto flex-1 py-6 grid gap-6 lg:grid-cols-[230px_1fr] items-start">
        <nav aria-label="Dashboard sections" className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex h-10 shrink-0 items-center justify-between gap-2 rounded-lg px-3.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-background text-foreground border border-border lg:border-0 lg:bg-transparent hover:bg-muted"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{tab.label}</span>
                </span>
                {tab.id === "inquiries" && newInquiryCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                      active ? "bg-white/20 text-white" : "bg-primary text-primary-foreground"
                    }`}
                  >
                    {newInquiryCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <main className="min-w-0">
          {activeTab === "insights" && (
            <InsightsPanel
              events={events}
              inquiries={inquiries}
              onRefresh={loadDashboardFeeds}
              refreshing={refreshing}
            />
          )}
          {activeTab === "inquiries" && (
            <InquiriesPanel inquiries={inquiries} onChange={setInquiries} />
          )}
          {activeTab === "portfolio" && <PortfolioPanel />}
          {activeTab === "clients" && <ClientsPanel />}
          {activeTab === "reviews" && <ReviewsPanel />}
          {activeTab === "services" && <ServicesPanel />}
          {activeTab === "settings" && <SiteSettingsPanel />}
          {activeTab === "qr" && <QrGeneratorPanel />}
        </main>
      </div>
    </div>
  );
};

export default Admin;
