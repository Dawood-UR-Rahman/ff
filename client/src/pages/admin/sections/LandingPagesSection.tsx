import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, Save, Plus, Trash2, Home } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/admin-api";

type FaqItem = { question: string; answer: string };
type FeatureItem = { title: string; description: string; icon: string };

export default function LandingPagesSection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [editingPage, setEditingPage] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);

  const [heading, setHeading] = useState("");
  const [subheading, setSubheading] = useState("");
  const [heroTitle, setHeroTitle] = useState("");
  const [heroDescription, setHeroDescription] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [features, setFeatures] = useState<FeatureItem[]>([]);
  const [faqItems, setFaqItems] = useState<FaqItem[]>([]);

  const { data: pages = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/landing-page-content"],
    queryFn: () => adminApi.getLandingPageContent(),
  });

  const openEdit = (page: any) => {
    setEditingPage(page);
    setHeading(page.heading || "");
    setSubheading(page.subheading || "");
    setHeroTitle(page.heroTitle || "");
    setHeroDescription(page.heroDescription || "");
    setMetaTitle(page.metaTitle || "");
    setMetaDescription(page.metaDescription || "");
    setFeatures(page.features || []);
    setFaqItems(page.faqItems || []);
    setShowDialog(true);
  };

  const handleSave = async () => {
    if (!editingPage) return;
    setSaving(true);
    try {
      await adminApi.updateLandingPageContent(editingPage.slug, {
        heading,
        subheading,
        heroTitle,
        heroDescription,
        metaTitle,
        metaDescription,
        features,
        faqItems,
      });
      toast({ title: "Landing page content saved" });
      setShowDialog(false);
      setEditingPage(null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/landing-page-content"] });
    } catch (error) {
      toast({ title: "Failed to save landing page", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const addFeature = () => setFeatures([...features, { title: "", description: "", icon: "" }]);
  const updateFeature = (i: number, field: keyof FeatureItem, val: string) => {
    const updated = [...features];
    updated[i][field] = val;
    setFeatures(updated);
  };
  const removeFeature = (i: number) => setFeatures(features.filter((_, idx) => idx !== i));

  const addFaq = () => setFaqItems([...faqItems, { question: "", answer: "" }]);
  const updateFaq = (i: number, field: "question" | "answer", val: string) => {
    const updated = [...faqItems];
    updated[i][field] = val;
    setFaqItems(updated);
  };
  const removeFaq = (i: number) => setFaqItems(faqItems.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Landing Pages</h2>
        <p className="text-sm text-muted-foreground">Manage landing page content and SEO</p>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading...</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Slug</TableHead>
                <TableHead>Heading</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pages.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-12 text-muted-foreground">
                    No landing pages found
                  </TableCell>
                </TableRow>
              ) : (
                pages.map((page) => (
                  <TableRow key={page._id || page.slug} data-testid={`landing-page-row-${page.slug}`}>
                    <TableCell className="font-medium">{page.slug}</TableCell>
                    <TableCell>{page.heading || "-"}</TableCell>
                    <TableCell>
                      <Button
                        size="icon" variant="ghost"
                        onClick={() => openEdit(page)}
                        data-testid={`button-edit-landing-${page.slug}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Landing Page: {editingPage?.slug}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Heading</Label>
                <Input value={heading} onChange={(e) => setHeading(e.target.value)} data-testid="input-lp-heading" />
              </div>
              <div className="space-y-2">
                <Label>Subheading</Label>
                <Input value={subheading} onChange={(e) => setSubheading(e.target.value)} data-testid="input-lp-subheading" />
              </div>
              <div className="space-y-2">
                <Label>Hero Title</Label>
                <Input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} data-testid="input-lp-hero-title" />
              </div>
              <div className="space-y-2">
                <Label>Meta Title</Label>
                <Input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} data-testid="input-lp-meta-title" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Hero Description</Label>
              <Textarea value={heroDescription} onChange={(e) => setHeroDescription(e.target.value)} rows={2} data-testid="input-lp-hero-desc" />
            </div>
            <div className="space-y-2">
              <Label>Meta Description</Label>
              <Textarea value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} rows={2} data-testid="input-lp-meta-desc" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-base font-medium">Features</Label>
                <Button size="sm" variant="outline" onClick={addFeature}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Feature
                </Button>
              </div>
              <div className="space-y-3 max-h-48 overflow-y-auto">
                {features.map((f, i) => (
                  <div key={i} className="p-3 border border-border rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-muted-foreground">Feature {i + 1}</Label>
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => removeFeature(i)}>
                        <Trash2 className="h-3 w-3 text-red-500" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Input placeholder="Title" value={f.title} onChange={(e) => updateFeature(i, "title", e.target.value)} />
                      <Input placeholder="Icon (e.g. Shield)" value={f.icon} onChange={(e) => updateFeature(i, "icon", e.target.value)} />
                    </div>
                    <Textarea placeholder="Description" rows={2} value={f.description} onChange={(e) => updateFeature(i, "description", e.target.value)} />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-base font-medium">FAQ Items</Label>
                <Button size="sm" variant="outline" onClick={addFaq}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add FAQ
                </Button>
              </div>
              <div className="space-y-3 max-h-48 overflow-y-auto">
                {faqItems.map((item, i) => (
                  <div key={i} className="p-3 border border-border rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-muted-foreground">FAQ {i + 1}</Label>
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => removeFaq(i)}>
                        <Trash2 className="h-3 w-3 text-red-500" />
                      </Button>
                    </div>
                    <Input
                      placeholder="Question"
                      value={item.question}
                      onChange={(e) => updateFaq(i, "question", e.target.value)}
                    />
                    <Textarea
                      placeholder="Answer"
                      rows={2}
                      value={item.answer}
                      onChange={(e) => updateFaq(i, "answer", e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button className="flex-1" onClick={handleSave} disabled={saving} data-testid="button-save-landing-page">
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Saving..." : "Save Landing Page"}
              </Button>
              <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
