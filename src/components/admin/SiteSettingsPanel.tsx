import { useEffect, useState } from "react";
import { Download, KeyRound, Plus, Save, ShieldCheck, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useSiteData } from "@/context/SiteDataContext";
import {
  addAdminUser,
  importSiteBundle,
  loadAdminUsers,
  removeAdminUser,
  updateLocalPin,
} from "@/lib/cmsStore";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { AdminUserItem, SiteConfig, SiteDataBundle } from "@/types/cms";

export function SiteSettingsPanel() {
  const { data, updateConfig, refresh } = useSiteData();
  const [form, setForm] = useState<SiteConfig>(data.config);
  const [saving, setSaving] = useState(false);

  const [adminUsers, setAdminUsers] = useState<AdminUserItem[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminName, setNewAdminName] = useState("");
  const [addingAdmin, setAddingAdmin] = useState(false);

  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [pinSaving, setPinSaving] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    loadAdminUsers()
      .then(setAdminUsers)
      .catch(() => {});
  }, []);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateConfig({
        ...form,
        heroShowcase: data.config.heroShowcase,
      });
      toast.success("Website content & contact settings saved.");
    } catch {
      toast.error("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newAdminEmail.trim())) {
      toast.error("Enter a valid Google / email address.");
      return;
    }
    setAddingAdmin(true);
    try {
      await addAdminUser(newAdminEmail, newAdminName);
      const updated = await loadAdminUsers();
      setAdminUsers(updated);
      setNewAdminEmail("");
      setNewAdminName("");
      toast.success("Authorized admin email added.");
    } catch {
      toast.error("Could not add admin email.");
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (email: string) => {
    if (adminUsers.length <= 1) {
      toast.error("At least one authorized admin account must remain.");
      return;
    }
    try {
      await removeAdminUser(email);
      setAdminUsers((prev) => prev.filter((a) => a.email !== email));
      toast.success("Admin access removed.");
    } catch {
      toast.error("Could not remove admin email.");
    }
  };

  const handlePinUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.trim().length < 4) {
      toast.error("New passcode must be at least 4 characters.");
      return;
    }
    setPinSaving(true);
    try {
      const ok = await updateLocalPin(currentPin.trim(), newPin.trim());
      if (ok) {
        toast.success("Local passcode updated.");
        setCurrentPin("");
        setNewPin("");
      } else {
        toast.error("Current passcode did not match.");
      }
    } finally {
      setPinSaving(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jay-ganesh-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SiteDataBundle;
      if (!parsed.config || !Array.isArray(parsed.portfolios)) {
        toast.error("Invalid backup file format.");
        return;
      }
      await importSiteBundle(parsed);
      await refresh();
      setForm(parsed.config);
      toast.success("Backup restored.");
    } catch {
      toast.error("Failed to read backup file.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Site Content, Contact & Settings</h2>
          <p className="text-sm text-muted-foreground">
            Update seasonal promo banners, hero copy, About text, contact numbers, hours, and admin access.
          </p>
        </div>
        <Badge variant={isSupabaseConfigured ? "default" : "secondary"}>
          {isSupabaseConfigured ? "Supabase Cloud Sync Active" : "Local Preview Storage"}
        </Badge>
      </div>

      <form onSubmit={handleSaveConfig} className="space-y-6">
        <Card className="border-border bg-background">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Seasonal / Festival Promo Banner</CardTitle>
            <CardDescription>
              Show a high-visibility top bar across every page for Ganpati, Diwali, or special offers.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <Switch
                id="promo-enabled"
                checked={form.promoBanner.enabled}
                onCheckedChange={(checked) =>
                  setForm({ ...form, promoBanner: { ...form.promoBanner, enabled: checked } })
                }
              />
              <Label htmlFor="promo-enabled">Show Announcement Banner on Website</Label>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="promo-text">Banner Text</Label>
              <Input
                id="promo-text"
                value={form.promoBanner.text}
                onChange={(e) =>
                  setForm({ ...form, promoBanner: { ...form.promoBanner, text: e.target.value } })
                }
                className="h-11"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="promo-cta">Button Text</Label>
                <Input
                  id="promo-cta"
                  value={form.promoBanner.ctaLabel}
                  onChange={(e) =>
                    setForm({ ...form, promoBanner: { ...form.promoBanner, ctaLabel: e.target.value } })
                  }
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="promo-href">Button Link</Label>
                <Input
                  id="promo-href"
                  value={form.promoBanner.ctaHref}
                  onChange={(e) =>
                    setForm({ ...form, promoBanner: { ...form.promoBanner, ctaHref: e.target.value } })
                  }
                  className="h-11"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-background">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Contact & Studio Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cfg-wa">WhatsApp / Primary Phone</Label>
                <Input
                  id="cfg-wa"
                  value={form.contact.whatsapp}
                  onChange={(e) =>
                    setForm({ ...form, contact: { ...form.contact, whatsapp: e.target.value } })
                  }
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cfg-sec-phone">Secondary Phone (optional)</Label>
                <Input
                  id="cfg-sec-phone"
                  value={form.contact.secondaryPhone}
                  onChange={(e) =>
                    setForm({ ...form, contact: { ...form.contact, secondaryPhone: e.target.value } })
                  }
                  className="h-11"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cfg-email">Email</Label>
                <Input
                  id="cfg-email"
                  type="email"
                  value={form.contact.email}
                  onChange={(e) =>
                    setForm({ ...form, contact: { ...form.contact, email: e.target.value } })
                  }
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cfg-hours">Working Hours</Label>
                <Input
                  id="cfg-hours"
                  value={form.contact.hours}
                  onChange={(e) =>
                    setForm({ ...form, contact: { ...form.contact, hours: e.target.value } })
                  }
                  className="h-11"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cfg-ig-handle">Instagram Handle</Label>
                <Input
                  id="cfg-ig-handle"
                  value={form.contact.instagramHandle}
                  onChange={(e) =>
                    setForm({ ...form, contact: { ...form.contact, instagramHandle: e.target.value } })
                  }
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cfg-ig-url">Instagram URL</Label>
                <Input
                  id="cfg-ig-url"
                  value={form.contact.instagramUrl}
                  onChange={(e) =>
                    setForm({ ...form, contact: { ...form.contact, instagramUrl: e.target.value } })
                  }
                  className="h-11"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cfg-fb-url">Facebook URL (optional)</Label>
                <Input
                  id="cfg-fb-url"
                  value={form.contact.facebookUrl}
                  onChange={(e) =>
                    setForm({ ...form, contact: { ...form.contact, facebookUrl: e.target.value } })
                  }
                  placeholder="https://facebook.com/..."
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cfg-maps">Google Maps Link</Label>
                <Input
                  id="cfg-maps"
                  value={form.contact.mapsUrl}
                  onChange={(e) =>
                    setForm({ ...form, contact: { ...form.contact, mapsUrl: e.target.value } })
                  }
                  className="h-11"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cfg-address">Studio Address</Label>
              <Textarea
                id="cfg-address"
                rows={2}
                value={form.contact.address}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, address: e.target.value } })
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-background">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Homepage & About Copy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cfg-brand">Brand Name</Label>
                <Input
                  id="cfg-brand"
                  value={form.brandName}
                  onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cfg-badge">Hero Location Badge</Label>
                <Input
                  id="cfg-badge"
                  value={form.locationBadge}
                  onChange={(e) => setForm({ ...form, locationBadge: e.target.value })}
                  className="h-11"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cfg-htitle">Hero Headline</Label>
                <Input
                  id="cfg-htitle"
                  value={form.heroTitle}
                  onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cfg-hhigh">Hero Orange Highlight Words</Label>
                <Input
                  id="cfg-hhigh"
                  value={form.heroHighlight}
                  onChange={(e) => setForm({ ...form, heroHighlight: e.target.value })}
                  className="h-11"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cfg-hdesc">Hero Description</Label>
              <Textarea
                id="cfg-hdesc"
                rows={3}
                value={form.heroDescription}
                onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cfg-story">About Us — Our Story</Label>
              <Textarea
                id="cfg-story"
                rows={3}
                value={form.aboutStory}
                onChange={(e) => setForm({ ...form, aboutStory: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cfg-mission">About Us — Our Mission</Label>
              <Textarea
                id="cfg-mission"
                rows={3}
                value={form.aboutMission}
                onChange={(e) => setForm({ ...form, aboutMission: e.target.value })}
              />
            </div>

            <div className="space-y-1.5 border-t border-border pt-4">
              <Label htmlFor="cfg-gtag">Google Analytics / Google Ads Tag ID (optional)</Label>
              <Input
                id="cfg-gtag"
                value={form.googleTagId ?? ""}
                onChange={(e) => setForm({ ...form, googleTagId: e.target.value })}
                placeholder="e.g., G-XXXXXXXXXX or AW-XXXXXXXXXX"
                className="h-11 max-w-md"
              />
              <p className="text-xs text-muted-foreground">
                Automatically sends WhatsApp clicks, phone clicks, and quote submissions to Google Analytics / Google Ads.
              </p>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" disabled={saving} className="h-11 px-6 bg-primary text-primary-foreground">
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? "Saving..." : "Save All Website Changes"}</span>
        </Button>
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        {isSupabaseConfigured ? (
          <Card className="border-border bg-background">
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Authorized Admin Accounts (OAuth)</span>
              </CardTitle>
              <CardDescription>
                Only emails listed here can access <code>/admin</code> and edit database records.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleAddAdmin} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <Input
                  type="email"
                  placeholder="Gmail / email address"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  className="h-10"
                />
                <Input
                  placeholder="Name (optional)"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  className="h-10"
                />
                <Button type="submit" disabled={addingAdmin} className="h-10 bg-primary text-primary-foreground">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add</span>
                </Button>
              </form>

              <div className="divide-y divide-border rounded-lg border border-border">
                {adminUsers.map((adm) => (
                  <div key={adm.email} className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{adm.email}</p>
                      <p className="text-xs text-muted-foreground">
                        {adm.displayName ? `${adm.displayName} · ` : ""}
                        {adm.lastLoginAt
                          ? `Last login ${new Date(adm.lastLoginAt).toLocaleDateString("en-IN")}`
                          : "Awaiting first OAuth login"}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive shrink-0"
                      aria-label={`Remove ${adm.email}`}
                      onClick={() => handleRemoveAdmin(adm.email)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-border bg-background">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Change Local Passcode</CardTitle>
              <CardDescription>Minimum 4 digits or characters.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePinUpdate} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="cur-pin">Current Passcode</Label>
                  <Input
                    id="cur-pin"
                    type="password"
                    value={currentPin}
                    onChange={(e) => setCurrentPin(e.target.value)}
                    className="h-11"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-pin">New Passcode</Label>
                  <Input
                    id="new-pin"
                    type="password"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    className="h-11"
                  />
                </div>
                <Button type="submit" variant="outline" disabled={pinSaving} className="h-10">
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  <span>{pinSaving ? "Updating..." : "Update Passcode"}</span>
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        <Card className="border-border bg-background">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Backup & Restore Snapshot</CardTitle>
            <CardDescription>
              Download a JSON snapshot anytime or restore saved site data.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={handleExportJson} className="h-10">
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Export Backup JSON</span>
              </Button>
              <label
                htmlFor="import-json"
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-muted"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Restore JSON</span>
              </label>
              <input id="import-json" type="file" accept=".json" className="sr-only" onChange={handleImportJson} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
