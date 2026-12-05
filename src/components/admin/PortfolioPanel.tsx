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
import { Textarea } from "@/components/ui/textarea";
import { PORTFOLIO_CATEGORIES } from "@/data/defaultSiteData";
import { useSiteData } from "@/context/SiteDataContext";
import { uploadMediaFile } from "@/lib/cmsStore";
import type { PortfolioItem } from "@/types/cms";

export function PortfolioPanel() {
  const { data, updatePortfolios } = useSiteData();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(PORTFOLIO_CATEGORIES[0]);
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);
  const [visible, setVisible] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory(PORTFOLIO_CATEGORIES[0]);
    setImageUrl("");
    setDescription("");
    setIsFeatured(true);
    setVisible(true);
  };

  const startEdit = (item: PortfolioItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setImageUrl(item.imageUrl);
    setDescription(item.description);
    setIsFeatured(item.isFeatured);
    setVisible(item.visible);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile(file, "portfolio");
      setImageUrl(url);
      toast.success("Image ready.");
    } catch {
      toast.error("Could not process image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) {
      toast.error("Please add both a title and an image.");
      return;
    }

    setSaving(true);
    try {
      let next: PortfolioItem[];
      if (editingId) {
        next = data.portfolios.map((item) =>
          item.id === editingId
            ? {
                ...item,
                title: title.trim(),
                category,
                imageUrl: imageUrl.trim(),
                description: description.trim(),
                isFeatured,
                visible,
              }
            : item
        );
      } else {
        const newItem: PortfolioItem = {
          id: `port-${Date.now().toString(36)}`,
          title: title.trim(),
          category,
          imageUrl: imageUrl.trim(),
          description: description.trim(),
          isFeatured,
          visible,
          sortOrder: data.portfolios.length + 1,
          createdAt: new Date().toISOString(),
        };
        next = [newItem, ...data.portfolios];
      }
      await updatePortfolios(next);
      toast.success(editingId ? "Portfolio item updated." : "Portfolio item added.");
      resetForm();
    } catch {
      toast.error("Failed to save portfolio item.");
    } finally {
      setSaving(false);
    }
  };

  const moveItem = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= data.portfolios.length) return;
    const copy = [...data.portfolios];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    await updatePortfolios(copy.map((item, idx) => ({ ...item, sortOrder: idx + 1 })));
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await updatePortfolios(data.portfolios.filter((i) => i.id !== deleteId));
    toast.success("Portfolio item removed.");
    if (editingId === deleteId) resetForm();
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Portfolio Manager</h2>
        <p className="text-sm text-muted-foreground">
          Upload new flex banners, LED boards, festival posters, or card designs directly from your phone or PC.
        </p>
      </div>

      <Card className="border-border bg-background">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            {editingId ? "Edit Portfolio Item" : "Add New Portfolio Item"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="port-title">Project Title</Label>
                <Input
                  id="port-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Kothrud Shopfront 3D LED Board"
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="port-category">Category</Label>
                <select
                  id="port-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {PORTFOLIO_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 items-end">
              <div className="space-y-1.5">
                <Label htmlFor="port-url">Image URL or Uploaded Path</Label>
                <Input
                  id="port-url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/portfolio/example.png or https://..."
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="port-file">Or Upload Image File</Label>
                <label
                  htmlFor="port-file"
                  className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-input bg-muted/40 px-4 text-sm font-medium hover:bg-muted transition-colors"
                >
                  <Upload className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>{uploading ? "Uploading..." : "Choose Photo"}</span>
                </label>
                <input
                  id="port-file"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleFileChange}
                />
              </div>
            </div>

            {imageUrl && (
              <div className="w-40 aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted">
                <img src={imageUrl} alt="Preview" className="h-full w-full object-cover" />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="port-desc">Short Description (shown in lightbox)</Label>
              <Textarea
                id="port-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Material, dimensions, or client note..."
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <div className="flex items-center gap-2">
                <Switch id="port-featured" checked={isFeatured} onCheckedChange={setIsFeatured} />
                <Label htmlFor="port-featured">Feature on Homepage</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch id="port-visible" checked={visible} onCheckedChange={setVisible} />
                <Label htmlFor="port-visible">Visible on Site</Label>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button type="submit" disabled={saving || uploading} className="h-10 bg-primary text-primary-foreground">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{saving ? "Saving..." : editingId ? "Save Changes" : "Add to Portfolio"}</span>
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={resetForm} className="h-10">
                  Cancel Edit
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.portfolios.map((item, idx) => (
          <Card key={item.id} className="overflow-hidden border-border bg-background flex flex-col justify-between">
            <div>
              <div className="aspect-[4/3] bg-muted overflow-hidden border-b border-border">
                <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
              </div>
              <CardContent className="p-4 space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="secondary">{item.category}</Badge>
                  {item.isFeatured && <Badge className="bg-primary/15 text-primary border-0">Featured</Badge>}
                  {!item.visible && <Badge variant="outline">Hidden</Badge>}
                </div>
                <p className="font-semibold text-sm text-foreground">{item.title}</p>
              </CardContent>
            </div>
            <div className="px-4 pb-4 flex items-center justify-between gap-2 border-t border-border pt-3">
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
                  disabled={idx === data.portfolios.length - 1}
                  aria-label="Move down"
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="sm" className="h-8 px-2.5" onClick={() => startEdit(item)}>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  aria-label={`Delete ${item.title}`}
                  onClick={() => setDeleteId(item.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <AlertDialog open={Boolean(deleteId)} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete portfolio item?</AlertDialogTitle>
            <AlertDialogDescription>
              This item will be removed from both the homepage showcase and the Portfolio page.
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
