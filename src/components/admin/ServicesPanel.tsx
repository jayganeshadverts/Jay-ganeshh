import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useSiteData } from "@/context/SiteDataContext";
import { SERVICE_ICON_MAP, getServiceIcon } from "@/lib/iconMap";
import { cleanMultilineText, cleanPlainText, containsUnsafeMarkup } from "@/lib/validation";
import type { ServiceItem } from "@/types/cms";

const ICON_OPTIONS = Object.keys(SERVICE_ICON_MAP);

export function ServicesPanel() {
  const { data, updateServices } = useSiteData();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [iconName, setIconName] = useState("Printer");
  const [seasonalTag, setSeasonalTag] = useState("");
  const [itemsText, setItemsText] = useState("");
  const [visible, setVisible] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setIconName("Printer");
    setSeasonalTag("");
    setItemsText("");
    setVisible(true);
  };

  const startEdit = (svc: ServiceItem) => {
    setEditingId(svc.id);
    setTitle(svc.title);
    setDescription(svc.description);
    setIconName(svc.iconName);
    setSeasonalTag(svc.seasonalTag ?? "");
    setItemsText(svc.items.join("\n"));
    setVisible(svc.visible);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = cleanPlainText(title, 80);
    const cleanDesc = cleanMultilineText(description, 400);
    if (!cleanTitle || !cleanDesc) {
      toast.error("Please provide a service title and description.");
      return;
    }
    if (containsUnsafeMarkup(cleanTitle) || containsUnsafeMarkup(cleanDesc)) {
      toast.error("HTML tags or unsafe characters are not allowed.");
      return;
    }

    const parsedItems = itemsText
      .split(/\n|,/)
      .map((s) => cleanPlainText(s, 60))
      .filter(Boolean)
      .slice(0, 12);

    const cleanTag = cleanPlainText(seasonalTag, 40);

    setSaving(true);
    try {
      let next: ServiceItem[];
      if (editingId) {
        next = data.services.map((s) =>
          s.id === editingId
            ? {
                ...s,
                title: cleanTitle,
                description: cleanDesc,
                iconName,
                seasonalTag: cleanTag || undefined,
                items: parsedItems,
                visible,
              }
            : s
        );
      } else {
        const added: ServiceItem = {
          id: `svc-${Date.now().toString(36)}`,
          title: cleanTitle,
          description: cleanDesc,
          iconName,
          seasonalTag: cleanTag || undefined,
          items: parsedItems,
          isFeatured: true,
          visible,
          sortOrder: data.services.length + 1,
        };
        next = [...data.services, added];
      }
      await updateServices(next);
      toast.success(editingId ? "Service updated." : "Service added.");
      resetForm();
    } catch {
      toast.error("Failed to save service.");
    } finally {
      setSaving(false);
    }
  };

  const moveItem = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= data.services.length) return;
    const copy = [...data.services];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    await updateServices(copy.map((s, idx) => ({ ...s, sortOrder: idx + 1 })));
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await updateServices(data.services.filter((s) => s.id !== deleteId));
    toast.success("Service removed.");
    if (editingId === deleteId) resetForm();
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Services & Seasonal Offerings</h2>
        <p className="text-sm text-muted-foreground">
          Add, edit, hide, or tag seasonal services (such as Ganeshotsav, Diwali, or Wedding invites).
        </p>
      </div>

      <Card className="border-border bg-background">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            {editingId ? "Edit Service" : "Add Service"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-1">
                <Label htmlFor="svc-title">Service Title</Label>
                <Input
                  id="svc-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Flex & Vinyl Printing"
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="svc-icon">Icon</Label>
                <select
                  id="svc-icon"
                  value={iconName}
                  onChange={(e) => setIconName(e.target.value)}
                  className="flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {ICON_OPTIONS.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="svc-tag">Seasonal Tag (optional)</Label>
                <Input
                  id="svc-tag"
                  value={seasonalTag}
                  onChange={(e) => setSeasonalTag(e.target.value)}
                  placeholder="e.g., Ganpati Special"
                  className="h-11"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="svc-desc">Description</Label>
              <Textarea
                id="svc-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain what is included..."
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="svc-items">Included Sub-Items (one per line or comma-separated)</Label>
              <Textarea
                id="svc-items"
                rows={3}
                value={itemsText}
                onChange={(e) => setItemsText(e.target.value)}
                placeholder={"Star Flex Banners\nVinyl Stickers\nShop Boards"}
              />
            </div>

            <div className="flex items-center gap-2">
              <Switch id="svc-visible" checked={visible} onCheckedChange={setVisible} />
              <Label htmlFor="svc-visible">Visible on Website</Label>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={saving} className="h-10 bg-primary text-primary-foreground">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{saving ? "Saving..." : editingId ? "Save Changes" : "Add Service"}</span>
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={resetForm} className="h-10">
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {data.services.map((svc, idx) => {
          const Icon = getServiceIcon(svc.iconName);
          return (
            <Card key={svc.id} className="border-border bg-background flex flex-col justify-between">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{svc.title}</p>
                      <div className="flex gap-1.5 mt-1">
                        {svc.seasonalTag && <Badge variant="secondary">{svc.seasonalTag}</Badge>}
                        {!svc.visible && <Badge variant="outline">Hidden</Badge>}
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{svc.description}</p>
                {svc.items.length > 0 && (
                  <p className="text-xs text-muted-foreground">Items: {svc.items.join(" · ")}</p>
                )}

                <div className="flex items-center justify-between border-t border-border pt-3">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === data.services.length - 1}
                      aria-label="Move down"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="sm" className="h-8 px-2.5" onClick={() => startEdit(svc)}>
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      aria-label={`Delete ${svc.title}`}
                      onClick={() => setDeleteId(svc.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <AlertDialog open={Boolean(deleteId)} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this service?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the service card from the Home and Services pages.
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
