import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Eye, Image, Inbox, MessageCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnalyticsEvent, InquiryItem } from "@/types/cms";

interface InsightsPanelProps {
  events: AnalyticsEvent[];
  inquiries: InquiryItem[];
  onRefresh: () => void;
  refreshing: boolean;
}

export function InsightsPanel({ events, inquiries, onRefresh, refreshing }: InsightsPanelProps) {
  const stats = useMemo(() => {
    const pageViews = events.filter((e) => e.eventType === "page_view").length;
    const whatsappClicks = events.filter((e) => e.eventType === "whatsapp_click").length;
    const portfolioViews = events.filter((e) => e.eventType === "portfolio_view").length;
    const contactActions = events.filter(
      (e) => e.eventType === "phone_click" || e.eventType === "email_click"
    ).length;

    const days: { day: string; dateKey: string; views: number; clicks: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().slice(0, 10);
      const dayLabel = d.toLocaleDateString("en-IN", { weekday: "short" });
      const dayEvents = events.filter((e) => e.createdAt.slice(0, 10) === dateKey);
      days.push({
        day: dayLabel,
        dateKey,
        views: dayEvents.filter((e) => e.eventType === "page_view").length,
        clicks: dayEvents.filter((e) => e.eventType !== "page_view").length,
      });
    }

    const labelCounts = new Map<string, number>();
    for (const e of events) {
      if (e.eventType === "portfolio_view" && e.label) {
        labelCounts.set(e.label, (labelCounts.get(e.label) ?? 0) + 1);
      }
    }
    const topWork = Array.from(labelCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const newInquiries = inquiries.filter((i) => i.status === "New").length;

    return { pageViews, whatsappClicks, portfolioViews, contactActions, days, topWork, newInquiries };
  }, [events, inquiries]);

  const kpis = [
    { label: "Total Page Views", value: stats.pageViews, icon: Eye },
    { label: "WhatsApp Clicks", value: stats.whatsappClicks, icon: MessageCircle },
    { label: "Portfolio Opens", value: stats.portfolioViews, icon: Image },
    { label: "Total Inquiries", value: inquiries.length, sub: `${stats.newInquiries} New`, icon: Inbox },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Website Insights</h2>
          <p className="text-sm text-muted-foreground">
            Website visits, WhatsApp clicks, and popular work samples from your live site.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onRefresh} disabled={refreshing} className="h-10 w-fit">
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
          <span>Refresh</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="border-border bg-background">
              <CardContent className="p-5 flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
                  <p className="text-3xl font-bold text-foreground tabular-nums mt-1">{kpi.value}</p>
                  {kpi.sub && <p className="text-xs text-primary font-medium mt-1">{kpi.sub}</p>}
                </div>
                <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-border bg-background">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Last 7 Days Activity</CardTitle>
            <CardDescription>Website visits compared with WhatsApp, phone, and form enquiries</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.days}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="views" name="Page Views" fill="#18181b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="clicks" name="Actions & Clicks" fill="#f97415" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border bg-background">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Top Viewed Work</CardTitle>
            <CardDescription>Most opened portfolio items</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.topWork.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">
                No portfolio clicks recorded yet.
              </p>
            ) : (
              <ul className="space-y-3">
                {stats.topWork.map(([title, count]) => (
                  <li
                    key={title}
                    className="flex items-center justify-between gap-3 border-b border-border pb-2.5 last:border-0"
                  >
                    <span className="text-sm text-foreground truncate">{title}</span>
                    <span className="text-xs font-semibold tabular-nums rounded-full bg-muted px-2.5 py-1 text-foreground">
                      {count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border bg-background">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Recent Activity Log</CardTitle>
          <CardDescription>Latest 10 interactions across pages</CardDescription>
        </CardHeader>
        <CardContent>
          {events.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">
              No visitor events yet. Visit the public pages to generate live activity.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {events.slice(0, 10).map((evt) => (
                <div key={evt.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="rounded bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
                      {evt.eventType}
                    </span>
                    <span className="text-foreground truncate">{evt.label || evt.path}</span>
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {new Date(evt.createdAt).toLocaleString("en-IN", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
