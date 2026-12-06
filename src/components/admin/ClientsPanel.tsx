import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, Upload } from "lucide-react";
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
import { useSiteData } from "@/context/SiteDataContext";
import { uploadMediaFile } from "@/lib/cmsStore";
import { isSupabaseConfigured } from "@/lib/supabase";
import { cleanPlainText, isSafeUrl, validateImageUpload } from "@/lib/validation";
import type { ClientItem } from "@/types/cms";

export function ClientsPanel() {
  const { data, updateClients } = useSiteData();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [sector, setSector] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [visible, setVisible] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSector("");
    setLogoUrl("");
    setVisible(true);
  };

  const startEdit = (item: ClientItem) => {
    setEditingId(item.id);
    setName(item.name);
    setSector(item.sector);
    setLogoUrl(item.logoUrl);
    setVisible(item.visible);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileCheck = validateImageUpload(file);
    if (!fileCheck.valid) {
      toast.error(fileCheck.error || "Invalid image file.");
      e.target.value = "";
      return;
    }
    setUploading(true);
    try {
      const url = await uploadMediaFile(file, "clients");
      setLogoUrl(url);
      toast.success("Logo ready.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to process logo.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = cleanPlainText(name, 100);
    const cleanUrl = logoUrl.trim();
    if (!cleanName || !cleanUrl) {
      toast.error("Please provide a client name and logo.");
      return;
    }
    if (!isSafeUrl(cleanUrl, { allowRelative: true, allowDataImage: !isSupabaseConfigured })) {
      toast.error("Logo URL must be a valid image URL or uploaded file.");
      return;
    }

    setSaving(true);
    try {
      const cleanSector = cleanPlainText(sector, 60);
      let next: ClientItem[];
      if (editingId) {
        next = data.clients.map((c) =>
          c.id === editingId
            ? { ...c, name: cleanName, sector: cleanSector, logoUrl: cleanUrl, visible }
            : c
        );
      } else {
        const added: ClientItem = {
          id: `client-${Date.now().toString(36)}`,
          name: cleanName,
          sector: cleanSector,
          logoUrl: cleanUrl,
          visible,
          sortOrder: data.clients.length + 1,
        };
        next = [...data.clients, added];
      }
      await updateClients(next);
      toast.success(editingId ? "Client updated." : "Client added.");
      resetForm();
    } catch {
      toast.error("Could not save client.");
    } finally {
      setSaving(false);
    }
  };

  const moveItem = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= data.clients.length) return;
    const copy = [...data.clients];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    await updateClients(copy.map((c, idx) => ({ ...c, sortOrder: idx + 1 })));
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await updateClients(data.clients.filter((c) => c.id !== deleteId));
    toast.success("Client removed.");
    if (editingId === deleteId) resetForm();
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Client Strip Manager</h2>
        <p className="text-sm text-muted-foreground">
          Add, reorder, or hide organization logos shown in the “Trusted by Leading Organizations” section.
        </p>
      </div>

      <Card className="border-border bg-background">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            {editingId ? "Edit Client" : "Add Client Logo"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cl-name">Organization Name</Label>
                <Input
                  id="cl-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., MIT World Peace University"
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cl-sector">Sector / Tag</Label>
                <Input
                  id="cl-sector"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  placeholder="e.g., Education"
                  className="h-11"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 items-end">
              <div className="space-y-1.5">
                <Label htmlFor="cl-url">Logo URL</Label>
                <Input
                  id="cl-url"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="/clients/mit.png or https://..."
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cl-file">Or Upload Logo</Label>
                <label
                  htmlFor="cl-file"
                  className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-input bg-muted/40 px-4 text-sm font-medium hover:bg-muted transition-colors"
                >
                  <Upload className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>{uploading ? "Uploading..." : "Choose Logo"}</span>
                </label>
                <input id="cl-file" type="file" accept="image/*" className="sr-only" onChange={handleFile} />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Switch id="cl-visible" checked={visible} onCheckedChange={setVisible} />
              <Label htmlFor="cl-visible">Visible on Website</Label>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={saving || uploading} className="h-10 bg-primary text-primary-foreground">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{saving ? "Saving..." : editingId ? "Save Changes" : "Add Client"}</span>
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.clients.map((client, idx) => (
          <Card key={client.id} className="border-border bg-background">
            <CardContent className="p-4 space-y-3">
              <div className="h-16 rounded-lg border border-border bg-muted/30 flex items-center justify-center p-2">
                <img src={client.logoUrl} alt={client.name} className="max-h-12 w-auto object-contain" />
              </div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-sm text-foreground">{client.name}</p>
                  {client.sector && <p className="text-xs text-muted-foreground">{client.sector}</p>}
                </div>
                {!client.visible && <Badge variant="outline">Hidden</Badge>}
              </div>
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
                    disabled={idx === data.clients.length - 1}
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="outline" size="sm" className="h-8 px-2.5" onClick={() => startEdit(client)}>
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    aria-label={`Delete ${client.name}`}
                    onClick={() => setDeleteId(client.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog open={Boolean(deleteId)} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this client?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the client logo from the homepage and About page strip.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground">
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
