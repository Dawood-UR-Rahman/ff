import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Save, Home } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/admin-api";

type FaqItem = { question: string; answer: string };

export default function HomepageSection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);

  const { data: content, isLoading } = useQuery({
    queryKey: ["/api/admin/homepage-content"],
    queryFn: () => adminApi.getHomepageContent(),
  });

  const [heroTitle, setHeroTitle] = useState(content?.heroContent?.title || "");
  const [heroSubtitle, setHeroSubtitle] = useState(content?.heroContent?.subtitle || "");
  const [heroButtonText, setHeroButtonText] = useState(content?.heroContent?.generateButtonText || "");
  const [faqItems, setFaqItems] = useState<FaqItem[]>(content?.faqItems || []);

  const addFaq = () => setFaqItems([...faqItems, { question: "", answer: "" }]);
  const updateFaq = (i: number, field: "question" | "answer", val: string) => {
    const updated = [...faqItems];
    updated[i][field] = val;
    setFaqItems(updated);
  };
  const removeFaq = (i: number) => setFaqItems(faqItems.filter((_, idx) => idx !== i));

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        heroContent: { title: heroTitle, subtitle: heroSubtitle, generateButtonText: heroButtonText },
        faqItems,
        statsContent: content?.statsContent || {
          emailsCreatedLabel: "Emails Created",
          messagesReceivedLabel: "Messages Received",
          activeUsersLabel: "Active Users",
          uptimeLabel: "Uptime",
        },
      };
      await adminApi.updateHomepageContent(payload);
      toast({ title: "Homepage content saved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/homepage-content"] });
      queryClient.invalidateQueries({ queryKey: ["/api/homepage-content"] });
    } catch (error) {
      toast({ title: "Failed to save homepage content", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-12 text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Homepage Content</h2>
        <p className="text-sm text-muted-foreground">Edit the content displayed on the homepage</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Home className="h-5 w-5" />
            Hero Section
          </h3>
          <div className="space-y-4">
            <div>
              <Label htmlFor="hero-title">Title</Label>
              <Input
                id="hero-title"
                value={heroTitle || content?.heroContent?.title || ""}
                onChange={(e) => setHeroTitle(e.target.value)}
                placeholder="Instant Temporary Email"
                data-testid="input-hero-title"
              />
            </div>
            <div>
              <Label htmlFor="hero-subtitle">Subtitle</Label>
              <Textarea
                id="hero-subtitle"
                value={heroSubtitle || content?.heroContent?.subtitle || ""}
                onChange={(e) => setHeroSubtitle(e.target.value)}
                placeholder="Protect your privacy with disposable email addresses"
                data-testid="input-hero-subtitle"
              />
            </div>
            <div>
              <Label htmlFor="hero-button">Button Text</Label>
              <Input
                id="hero-button"
                value={heroButtonText || content?.heroContent?.generateButtonText || ""}
                onChange={(e) => setHeroButtonText(e.target.value)}
                placeholder="Generate Email Address"
                data-testid="input-hero-button"
              />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">FAQ Items</h3>
            <Button size="sm" variant="outline" onClick={addFaq} data-testid="button-add-faq">
              <Plus className="h-4 w-4 mr-1" />
              Add
            </Button>
          </div>
          <div className="space-y-4 max-h-80 overflow-y-auto">
            {(faqItems.length > 0 ? faqItems : content?.faqItems || []).map((item, i) => (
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
                  data-testid={`input-faq-q-${i}`}
                />
                <Textarea
                  placeholder="Answer"
                  rows={2}
                  value={item.answer}
                  onChange={(e) => updateFaq(i, "answer", e.target.value)}
                  data-testid={`input-faq-a-${i}`}
                />
              </div>
            ))}
            {faqItems.length === 0 && (!content?.faqItems || content.faqItems.length === 0) && (
              <p className="text-sm text-muted-foreground text-center py-4">No FAQ items yet</p>
            )}
          </div>
        </Card>
      </div>

      <Button onClick={handleSave} disabled={saving} className="w-full max-w-xs" data-testid="button-save-homepage">
        <Save className="h-4 w-4 mr-2" />
        {saving ? "Saving..." : "Save Homepage Content"}
      </Button>
    </div>
  );
}
