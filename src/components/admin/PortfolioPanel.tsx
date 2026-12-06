import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Images, Pencil, Plus, Save, Trash2, Upload, X } from "lucide-react";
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_SITE_DATA, PORTFOLIO_CATEGORIES } from "@/data/defaultSiteData";
import { useSiteData } from "@/context/SiteDataContext";
import { uploadMediaFile } from "@/lib/cmsStore";
import { isSupabaseConfigured } from "@/lib/supabase";
import {
  cleanMultilineText,
  cleanPlainText,
  isSafeUrl,
  validateImageUpload,
} from "@/lib/validation";
import type { HeroShowcaseSlot, PortfolioFrameShape, PortfolioItem } from "@/types/cms";

const HERO_SLOT_META = [
  { label: "Slot 1 — Left Tall Box (3:4)", ratioClass: "aspect-[3/4]" },
  { label: "Slot 2 — Top Right Box (4:3)", ratioClass: "aspect-[4/3]" },
  { label: "Slot 3 — Bottom Right Box (4:3)", ratioClass: "aspect-[4/3]" },
] as const;

const SHAPE_OPTIONS: { value: PortfolioFrameShape; label: string }[] = [
  { value: "auto", label: "Adapt Box to Media (Auto)" },
  { value: "landscape", label: "Wide Signboard (16:9 Crop)" },
  { value: "standard", label: "Standard Card (4:3 Crop)" },
  { value: "portrait", label: "Portrait Poster (3:4 Crop)" },
];

export function PortfolioPanel() {
  const { data, updatePortfolios, updateConfig } = useSiteData();

  // Fixed 3 Hero Showcase slots
  const [heroSlots, setHeroSlots] = useState<[HeroShowcaseSlot, HeroShowcaseSlot, HeroShowcaseSlot]>(
    data.config.heroShowcase ?? DEFAULT_SITE_DATA.config.heroShowcase!
  );
  const [heroUploadingIdx, setHeroUploadingIdx] = useState<number | null>(null);
  const [savingHero, setSavingHero] = useState(false);

  useEffect(() => {
    if (data.config.heroShowcase) {
      setHeroSlots(data.config.heroShowcase);
    }
  }, [data.config.heroShowcase]);

  // Adapting Bento Portfolio item state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(PORTFOLIO_CATEGORIES[0]);
  const [frameShape, setFrameShape] = useState<PortfolioFrameShape>("auto");
  const [imageUrl, setImageUrl] = useState("");
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [extraUrlInput, setExtraUrlInput] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [material, setMaterial] = useState("");
  const [locationArea, setLocationArea] = useState("");
  const [description, setDescription] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);
  const [visible, setVisible] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleHeroUpload = async (idx: 0 | 1 | 2, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileCheck = validateImageUpload(file);
    if (!fileCheck.valid) {
      toast.error(fileCheck.error || "Invalid image file.");
      e.target.value = "";
      return;
    }
    setHeroUploadingIdx(idx);
    try {
      const url = await uploadMediaFile(file, "portfolio");
      setHeroSlots((prev) => {
        const next = [...prev] as [HeroShowcaseSlot, HeroShowcaseSlot, HeroShowcaseSlot];
        next[idx] = { ...next[idx], imageUrl: url };
        return next;
      });
      toast.success(`Hero Slot ${idx + 1} image uploaded.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not upload hero image.");
    } finally {
      setHeroUploadingIdx(null);
      e.target.value = "";
    }
  };

  const handlePickFromPortfolio = (idx: 0 | 1 | 2, portfolioId: string) => {
    const picked = data.portfolios.find((p) => p.id === portfolioId);
    if (!picked) return;
    setHeroSlots((prev) => {
      const next = [...prev] as [HeroShowcaseSlot, HeroShowcaseSlot, HeroShowcaseSlot];
      next[idx] = { imageUrl: picked.imageUrl, title: picked.title };
      return next;
    });
  };

  const handleSaveHeroSlots = async () => {
    const allowDataUrl = !isSupabaseConfigured;
    for (let i = 0; i < 3; i += 1) {
      const slot = heroSlots[i];
      if (!isSafeUrl(slot.imageUrl, { allowRelative: true, allowDataImage: allowDataUrl })) {
        toast.error(`Hero Slot ${i + 1} needs a valid image URL or uploaded photo.`);
        return;
      }
      if (!cleanPlainText(slot.title, 120)) {
        toast.error(`Hero Slot ${i + 1} needs a short title.`);
        return;
      }
    }

    const cleanedSlots = heroSlots.map((slot) => ({
      imageUrl: slot.imageUrl.trim(),
      title: cleanPlainText(slot.title, 120),
    })) as [HeroShowcaseSlot, HeroShowcaseSlot, HeroShowcaseSlot];

    setSavingHero(true);
    try {
      await updateConfig({
        ...data.config,
        heroShowcase: cleanedSlots,
      });
      toast.success("Hero Top 3 images saved.");
    } catch {
      toast.error("Failed to save Hero images.");
    } finally {
      setSavingHero(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory(PORTFOLIO_CATEGORIES[0]);
    setFrameShape("auto");
    setImageUrl("");
    setGalleryUrls([]);
    setExtraUrlInput("");
    setDimensions("");
    setMaterial("");
    setLocationArea("");
    setDescription("");
    setIsFeatured(true);
    setVisible(true);
  };

  const startEdit = (item: PortfolioItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setFrameShape(item.frameShape ?? "auto");
    setImageUrl(item.imageUrl);
    setGalleryUrls(item.galleryUrls ?? []);
    setDimensions(item.dimensions ?? "");
    setMaterial(item.material ?? "");
    setLocationArea(item.locationArea ?? "");
    setDescription(item.description);
    setIsFeatured(item.isFeatured);
    setVisible(item.visible);
    document.getElementById("portfolio-form-card")?.scrollIntoView({ behavior: "smooth" });
  };

  const handlePrimaryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      const url = await uploadMediaFile(file, "portfolio");
      setImageUrl(url);
      toast.success("Main image ready.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not process image.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const invalidFile = files.find((f) => !validateImageUpload(f).valid);
    if (invalidFile) {
      toast.error(validateImageUpload(invalidFile).error || "Invalid image file.");
      e.target.value = "";
      return;
    }
    setUploading(true);
    try {
      const uploaded = await Promise.all(files.map((f) => uploadMediaFile(f, "portfolio")));
      setGalleryUrls((prev) => [...prev, ...uploaded]);
      toast.success(`Added ${uploaded.length} gallery photo(s).`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not upload gallery photo(s).");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const addGalleryUrl = () => {
    const clean = extraUrlInput.trim();
    if (!clean) return;
    if (!isSafeUrl(clean, { allowRelative: true, allowDataImage: !isSupabaseConfigured })) {
      toast.error("Please enter a valid image URL (https://... or /portfolio/...).");
      return;
    }
    setGalleryUrls((prev) => [...prev, clean]);
    setExtraUrlInput("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = cleanPlainText(title, 120);
    const cleanUrl = imageUrl.trim();
    if (!cleanTitle || !cleanUrl) {
      toast.error("Please add both a project title and a main image.");
      return;
    }
    if (!isSafeUrl(cleanUrl, { allowRelative: true, allowDataImage: !isSupabaseConfigured })) {
      toast.error("Main cover photo must be a valid image URL or uploaded photo.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: cleanTitle,
        category,
        placement: "portfolio" as const,
        frameShape,
        imageUrl: cleanUrl,
        galleryUrls: galleryUrls.filter((u) =>
          isSafeUrl(u, { allowRelative: true, allowDataImage: !isSupabaseConfigured })
        ),
        dimensions: cleanPlainText(dimensions, 60),
        material: cleanPlainText(material, 80),
        locationArea: cleanPlainText(locationArea, 80),
        description: cleanMultilineText(description, 1000),
        isFeatured,
        visible,
      };

      let next: PortfolioItem[];
      if (editingId) {
        next = data.portfolios.map((item) =>
          item.id === editingId ? { ...item, ...payload } : item
        );
      } else {
        const newItem: PortfolioItem = {
          id: `port-${Date.now().toString(36)}`,
          ...payload,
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
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Hero Top 3 & Portfolio Manager</h2>
        <p className="text-sm text-muted-foreground">
          Set the 3 fixed Hero showcase images independently, and manage your Portfolio gallery with adapting boxes.
        </p>
      </div>

      {/* SECTION 1: FIXED 3-IMAGE HERO SHOWCASE */}
      <Card className="border-border bg-background">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Hero Section — Top 3 Fixed Showcase Images
          </CardTitle>
          <CardDescription>
            Choose or upload the 3 images shown in the fixed Hero grid (1 tall left + 2 stacked right).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-5 md:grid-cols-3">
            {([0, 1, 2] as const).map((idx) => {
              const slot = heroSlots[idx];
              const meta = HERO_SLOT_META[idx];
              return (
                <div key={idx} className="rounded-xl border border-border bg-muted/20 p-4 space-y-3">
                  <p className="text-xs font-semibold text-foreground">{meta.label}</p>
                  <div className={`w-full overflow-hidden rounded-lg border border-border bg-muted ${meta.ratioClass}`}>
                    {slot.imageUrl && (
                      <img src={slot.imageUrl} alt={slot.title} className="h-full w-full object-cover" />
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`hero-pick-${idx}`} className="text-xs">
                      Pick from Portfolio
                    </Label>
                    <select
                      id={`hero-pick-${idx}`}
                      value=""
                      onChange={(e) => {
                        if (e.target.value) handlePickFromPortfolio(idx, e.target.value);
                      }}
                      className="flex h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs"
                    >
                      <option value="">Select existing work...</option>
                      {data.portfolios.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`hero-url-${idx}`} className="text-xs">
                      Image URL
                    </Label>
                    <Input
                      id={`hero-url-${idx}`}
                      value={slot.imageUrl}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHeroSlots((prev) => {
                          const next = [...prev] as [HeroShowcaseSlot, HeroShowcaseSlot, HeroShowcaseSlot];
                          next[idx] = { ...next[idx], imageUrl: val };
                          return next;
                        });
                      }}
                      className="h-9 text-xs bg-background"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`hero-title-${idx}`} className="text-xs">
                      Alt Title
                    </Label>
                    <Input
                      id={`hero-title-${idx}`}
                      value={slot.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHeroSlots((prev) => {
                          const next = [...prev] as [HeroShowcaseSlot, HeroShowcaseSlot, HeroShowcaseSlot];
                          next[idx] = { ...next[idx], title: val };
                          return next;
                        });
                      }}
                      className="h-9 text-xs bg-background"
                    />
                  </div>

                  <label
                    htmlFor={`hero-file-${idx}`}
                    className="flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-input bg-background px-3 text-xs font-medium hover:bg-muted transition-colors"
                  >
                    <Upload className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>{heroUploadingIdx === idx ? "Uploading..." : "Upload Photo"}</span>
                  </label>
                  <input
                    id={`hero-file-${idx}`}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => handleHeroUpload(idx, e)}
                  />
                </div>
              );
            })}
          </div>

          <Button
            type="button"
            onClick={handleSaveHeroSlots}
            disabled={savingHero || heroUploadingIdx !== null}
            className="h-10 bg-primary text-primary-foreground"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{savingHero ? "Saving..." : "Save Hero Top 3 Images"}</span>
          </Button>
        </CardContent>
      </Card>

      {/* SECTION 2: ADAPTING BENTO PORTFOLIO GALLERY */}
      <Card id="portfolio-form-card" className="border-border bg-background">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            {editingId ? "Edit Portfolio Item" : "Add to Portfolio Gallery (Adapting Bento Boxes)"}
          </CardTitle>
          <CardDescription>
            Portfolio cards automatically adapt box height to match your uploaded image proportions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="port-title">Project Title</Label>
                <Input
                  id="port-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., 3D Acrylic LED Shop Board"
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
              <div className="space-y-1.5">
                <Label htmlFor="port-shape">Portfolio Box Sizing</Label>
                <select
                  id="port-shape"
                  value={frameShape}
                  onChange={(e) => setFrameShape(e.target.value as PortfolioFrameShape)}
                  className="flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {SHAPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="port-size">Size / Dimensions (optional)</Label>
                <Input
                  id="port-size"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="e.g., 12 × 4 ft"
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="port-mat">Material / Lighting (optional)</Label>
                <Input
                  id="port-mat"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  placeholder="e.g., 3D Acrylic + Warm LED"
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="port-area">Location / Area (optional)</Label>
                <Input
                  id="port-area"
                  value={locationArea}
                  onChange={(e) => setLocationArea(e.target.value)}
                  placeholder="e.g., Paud Road, Kothrud"
                  className="h-11"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 items-end">
              <div className="space-y-1.5">
                <Label htmlFor="port-url">Main Cover Photo URL</Label>
                <Input
                  id="port-url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/portfolio/example.png or https://..."
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="port-file">Or Upload Main Cover Photo</Label>
                <label
                  htmlFor="port-file"
                  className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-input bg-muted/40 px-4 text-sm font-medium hover:bg-muted transition-colors"
                >
                  <Upload className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>{uploading ? "Uploading..." : "Choose Cover Photo"}</span>
                </label>
                <input
                  id="port-file"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handlePrimaryUpload}
                />
              </div>
            </div>

            {imageUrl && (
              <div className="w-48 overflow-hidden rounded-lg border border-border bg-muted">
                <img src={imageUrl} alt="Adaptive preview" className="w-full h-auto block" />
              </div>
            )}

            <div className="space-y-2 rounded-lg border border-border bg-muted/20 p-4">
              <Label className="text-sm font-semibold">
                Additional Gallery Photos (Close-ups, Night-Lit View, Installed Angles)
              </Label>
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  value={extraUrlInput}
                  onChange={(e) => setExtraUrlInput(e.target.value)}
                  placeholder="Paste extra photo URL..."
                  className="h-10 bg-background"
                />
                <Button type="button" variant="outline" onClick={addGalleryUrl} className="h-10 shrink-0">
                  Add URL
                </Button>
                <label
                  htmlFor="port-gallery-files"
                  className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-input bg-background px-3.5 text-sm font-medium hover:bg-muted"
                >
                  <Images className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>Upload Extra Photos</span>
                </label>
                <input
                  id="port-gallery-files"
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={handleGalleryUpload}
                />
              </div>

              {galleryUrls.length > 0 && (
                <div className="flex flex-wrap gap-3 pt-2">
                  {galleryUrls.map((src, idx) => (
                    <div key={`${src}-${idx}`} className="relative h-20 w-24 rounded-lg overflow-hidden border border-border bg-muted">
                      <img src={src} alt={`Gallery ${idx + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        aria-label={`Remove gallery photo ${idx + 1}`}
                        onClick={() => setGalleryUrls((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="port-desc">Project Notes (shown in lightbox)</Label>
              <Textarea
                id="port-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Details about finish, LED type, mounting, or client..."
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <div className="flex items-center gap-2">
                <Switch id="port-featured" checked={isFeatured} onCheckedChange={setIsFeatured} />
                <Label htmlFor="port-featured">Feature in Homepage “Our Work”</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch id="port-visible" checked={visible} onCheckedChange={setVisible} />
                <Label htmlFor="port-visible">Visible on Portfolio</Label>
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

      <div className="columns-1 sm:columns-2 lg:columns-3 gap-4">
        {data.portfolios.map((item, idx) => {
          const photoTotal = 1 + (item.galleryUrls?.length ?? 0);
          return (
            <Card
              key={item.id}
              className="mb-4 break-inside-avoid overflow-hidden border-border bg-background flex flex-col justify-between"
            >
              <div>
                <div className="relative bg-muted overflow-hidden border-b border-border">
                  <img src={item.imageUrl} alt={item.title} className="w-full h-auto block" />
                  {photoTotal > 1 && (
                    <span className="absolute top-2 right-2 rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-medium text-white tabular-nums">
                      {photoTotal} photos
                    </span>
                  )}
                </div>
                <CardContent className="p-4 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="secondary">{item.category}</Badge>
                    {item.isFeatured && <Badge className="bg-primary/15 text-primary border-0">Featured</Badge>}
                    <Badge variant="outline" className="capitalize">
                      {item.frameShape === "auto" || !item.frameShape ? "Auto Box" : item.frameShape}
                    </Badge>
                    {!item.visible && <Badge variant="outline">Hidden</Badge>}
                  </div>
                  <p className="font-semibold text-sm text-foreground">{item.title}</p>
                  {(item.dimensions || item.material) && (
                    <p className="text-xs text-muted-foreground">
                      {[item.dimensions, item.material].filter(Boolean).join(" · ")}
                    </p>
                  )}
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
          );
        })}
      </div>

      <AlertDialog open={Boolean(deleteId)} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete portfolio item?</AlertDialogTitle>
            <AlertDialogDescription>
              This item will be removed from the Portfolio gallery.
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
