import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { deleteInquiry, updateInquiryStatus } from "@/lib/cmsStore";
import { buildWhatsAppUrl } from "@/lib/contactHelpers";
import type { InquiryItem, InquiryStatus } from "@/types/cms";

interface InquiriesPanelProps {
  inquiries: InquiryItem[];
  onChange: (next: InquiryItem[]) => void;
}

const STATUSES: InquiryStatus[] = ["New", "Quoted", "In Progress", "Done"];

export function InquiriesPanel({ inquiries, onChange }: InquiriesPanelProps) {
  const [filter, setFilter] = useState<"All" | InquiryStatus>("All");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = filter === "All" ? inquiries : inquiries.filter((i) => i.status === filter);

  const handleStatusChange = async (id: string, status: InquiryStatus) => {
    try {
      await updateInquiryStatus(id, status);
      onChange(inquiries.map((i) => (i.id === id ? { ...i, status } : i)));
      toast.success(`Marked as ${status}`);
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteInquiry(deleteId);
      onChange(inquiries.filter((i) => i.id !== deleteId));
      toast.success("Inquiry deleted.");
    } catch {
      toast.error("Failed to delete inquiry.");
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Quote Inquiries Inbox</h2>
        <p className="text-sm text-muted-foreground">
          View customer quote requests submitted on the Contact form and reply directly on WhatsApp.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["All", ...STATUSES] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`h-9 rounded-full px-3.5 text-xs font-medium border transition-colors ${
              filter === tab
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-foreground border-border hover:bg-muted"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="border-border bg-background">
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            No inquiries in this view yet.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const waReply = buildWhatsAppUrl(
              item.phone,
              `Namaste ${item.name}, thank you for contacting Jay Ganesh Advertising regarding "${item.service}".`
            );
            return (
              <Card key={item.id} className="border-border bg-background">
                <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-foreground">{item.name}</span>
                      <Badge variant="secondary">{item.service}</Badge>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {new Date(item.createdAt).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground tabular-nums">
                      Phone: <span className="text-foreground font-medium">{item.phone}</span>
                      {item.email ? ` · Email: ${item.email}` : ""}
                    </p>
                    <p className="text-sm text-foreground leading-relaxed pt-1">{item.message}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label={`Status for ${item.name}`}
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.id, e.target.value as InquiryStatus)}
                      className="h-9 rounded-md border border-input bg-background px-2.5 text-xs font-medium"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>

                    {item.phone && (
                      <Button asChild size="sm" className="h-9 bg-primary text-primary-foreground">
                        <a href={waReply} target="_blank" rel="noopener noreferrer">
                          <WhatsAppIcon className="h-3.5 w-3.5" />
                          <span>Reply on WhatsApp</span>
                        </a>
                      </Button>
                    )}

                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 text-destructive hover:text-destructive"
                      aria-label={`Delete inquiry from ${item.name}`}
                      onClick={() => setDeleteId(item.id)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <AlertDialog open={Boolean(deleteId)} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this inquiry?</AlertDialogTitle>
            <AlertDialogDescription>
              This action permanently removes the customer inquiry from your inbox.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
