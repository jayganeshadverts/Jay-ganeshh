import { useState } from "react";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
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
import { cleanMultilineText, cleanPlainText, containsUnsafeMarkup } from "@/lib/validation";
import type { ReviewItem } from "@/types/cms";

export function ReviewsPanel() {
  const { data, updateReviews } = useSiteData();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [author, setAuthor] = useState("");
  const [roleOrCompany, setRoleOrCompany] = useState("");
  const [rating, setRating] = useState(5);
  const [source, setSource] = useState<ReviewItem["source"]>("Google");
  const [dateLabel, setDateLabel] = useState("");
  const [comment, setComment] = useState("");
  const [visible, setVisible] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setAuthor("");
    setRoleOrCompany("");
    setRating(5);
    setSource("Google");
    setDateLabel("");
    setComment("");
    setVisible(true);
  };

  const startEdit = (r: ReviewItem) => {
    setEditingId(r.id);
    setAuthor(r.author);
    setRoleOrCompany(r.roleOrCompany);
    setRating(r.rating);
    setSource(r.source);
    setDateLabel(r.dateLabel);
    setComment(r.comment);
    setVisible(r.visible);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAuthor = cleanPlainText(author, 80);
    const cleanComment = cleanMultilineText(comment, 600);
    if (!cleanAuthor || cleanAuthor.length < 2 || !cleanComment || cleanComment.length < 5) {
      toast.error("Please enter the customer name and a review comment (at least 5 characters).");
      return;
    }
    if (containsUnsafeMarkup(cleanAuthor) || containsUnsafeMarkup(cleanComment)) {
      toast.error("HTML tags or unsafe characters are not allowed.");
      return;
    }
    const safeRating = Math.min(5, Math.max(1, Math.round(rating)));

    setSaving(true);
    try {
      const cleanRole = cleanPlainText(roleOrCompany, 80);
      const cleanDate = cleanPlainText(dateLabel, 40);
      let next: ReviewItem[];
      if (editingId) {
        next = data.reviews.map((r) =>
          r.id === editingId
            ? {
                ...r,
                author: cleanAuthor,
                roleOrCompany: cleanRole,
                rating: safeRating,
                source,
                dateLabel: cleanDate,
                comment: cleanComment,
                visible,
              }
            : r
        );
      } else {
        const added: ReviewItem = {
          id: `rev-${Date.now().toString(36)}`,
          author: cleanAuthor,
          roleOrCompany: cleanRole,
          rating: safeRating,
          source,
          dateLabel:
            cleanDate ||
            new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
          comment: cleanComment,
          visible,
          createdAt: new Date().toISOString(),
        };
        next = [added, ...data.reviews];
      }
      await updateReviews(next);
      toast.success(editingId ? "Review updated." : "Review added.");
      resetForm();
    } catch {
      toast.error("Failed to save review.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await updateReviews(data.reviews.filter((r) => r.id !== deleteId));
    toast.success("Review deleted.");
    if (editingId === deleteId) resetForm();
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Customer Reviews Manager</h2>
        <p className="text-sm text-muted-foreground">
          Add, edit, or hide real customer reviews from Google, WhatsApp, or in-shop feedback.
        </p>
      </div>

      <Card className="border-border bg-background">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            {editingId ? "Edit Review" : "Add Customer Review"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="rev-author">Customer Name</Label>
                <Input
                  id="rev-author"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g., Rohan Kulkarni"
                  className="h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rev-role">Business / Locality (optional)</Label>
                <Input
                  id="rev-role"
                  value={roleOrCompany}
                  onChange={(e) => setRoleOrCompany(e.target.value)}
                  placeholder="e.g., Kothrud, Pune"
                  className="h-11"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Rating</Label>
                <div className="flex items-center gap-1 h-11">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Set rating to ${star} stars`}
                      className="p-1.5 rounded hover:bg-muted"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= rating ? "fill-primary text-primary" : "text-muted-foreground/40"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rev-source">Source</Label>
                <select
                  id="rev-source"
                  value={source}
                  onChange={(e) => setSource(e.target.value as ReviewItem["source"])}
                  className="flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="Google">Google</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Direct">Direct</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rev-date">Date Label (optional)</Label>
                <Input
                  id="rev-date"
                  value={dateLabel}
                  onChange={(e) => setDateLabel(e.target.value)}
                  placeholder="e.g., Nov 2026"
                  className="h-11"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rev-comment">Review Quote</Label>
              <Textarea
                id="rev-comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write or paste the customer's feedback..."
              />
            </div>

            <div className="flex items-center gap-2">
              <Switch id="rev-visible" checked={visible} onCheckedChange={setVisible} />
              <Label htmlFor="rev-visible">Show on Website</Label>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={saving} className="h-10 bg-primary text-primary-foreground">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{saving ? "Saving..." : editingId ? "Save Changes" : "Add Review"}</span>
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

      {data.reviews.length === 0 ? (
        <Card className="border-border bg-background">
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            No reviews added yet. Use the form above whenever you receive customer reviews.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.reviews.map((rev) => (
            <Card key={rev.id} className="border-border bg-background flex flex-col justify-between">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < rev.rating ? "fill-primary text-primary" : "text-muted-foreground/30"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="secondary">{rev.source}</Badge>
                    {!rev.visible && <Badge variant="outline">Hidden</Badge>}
                  </div>
                </div>
                <p className="text-sm text-foreground leading-relaxed">“{rev.comment}”</p>
                <div className="text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">{rev.author}</span>
                  {rev.roleOrCompany ? ` · ${rev.roleOrCompany}` : ""}
                  {rev.dateLabel ? ` · ${rev.dateLabel}` : ""}
                </div>
                <div className="flex justify-end gap-1 border-t border-border pt-3">
                  <Button variant="outline" size="sm" className="h-8 px-2.5" onClick={() => startEdit(rev)}>
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    aria-label={`Delete review by ${rev.author}`}
                    onClick={() => setDeleteId(rev.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={Boolean(deleteId)} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this review?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the review from your website.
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
