import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/admin-api";
import { faqPageContentSchema, type InsertFAQPageContent } from "@shared/schema";

type FaqItem = { question: string; answer: string };

export default function FaqPageSection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [faqItems, setFaqItems] = useState<FaqItem[]>([]);

  const { data: content, isLoading } = useQuery({
    queryKey: ["/api/admin/faq-page-content"],
    queryFn: () => adminApi.getFaqPageContent(),
  });

  useEffect(() => {
    if (content?.faqItems) {
      setFaqItems(content.faqItems);
    }
  }, [content?.faqItems]);

  const form = useForm<InsertFAQPageContent>({
    resolver: zodResolver(faqPageContentSchema),
    defaultValues: {
      heading: "Frequently Asked Questions",
      subheading: "Find answers to common questions",
      description: "",
      metaTitle: "FAQ | TempMail",
      metaDescription: "",
    },
    values: content ? {
      heading: content.heading || "",
      subheading: content.subheading || "",
      description: content.description || "",
      metaTitle: content.metaTitle || "",
      metaDescription: content.metaDescription || "",
    } : undefined,
  });

  const addFaq = () => setFaqItems([...faqItems, { question: "", answer: "" }]);
  const updateFaq = (i: number, field: "question" | "answer", val: string) => {
    const updated = [...faqItems];
    updated[i][field] = val;
    setFaqItems(updated);
  };
  const removeFaq = (i: number) => setFaqItems(faqItems.filter((_, idx) => idx !== i));

  const handleSave = async (data: InsertFAQPageContent) => {
    try {
      await adminApi.updateFaqPageContent({ ...data, faqItems });
      toast({ title: "FAQ page content saved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/faq-page-content"] });
      queryClient.invalidateQueries({ queryKey: ["/api/faq-page-content"] });
    } catch (error) {
      toast({ title: "Failed to save FAQ page content", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    }
  };

  if (isLoading) {
    return <div className="text-center py-12 text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">FAQ Page Content</h2>
        <p className="text-sm text-muted-foreground">Edit the FAQ page content</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Page Info</h3>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
              <FormField
                control={form.control}
                name="heading"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Heading</FormLabel>
                    <FormControl><Input data-testid="input-faq-heading" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="subheading"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subheading</FormLabel>
                    <FormControl><Input data-testid="input-faq-subheading" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl><Textarea rows={3} data-testid="input-faq-description" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="metaTitle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Meta Title</FormLabel>
                    <FormControl><Input data-testid="input-faq-meta-title" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="metaDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Meta Description</FormLabel>
                    <FormControl><Textarea rows={2} data-testid="input-faq-meta-desc" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" data-testid="button-save-faq-page">
                <Save className="h-4 w-4 mr-2" />
                Save FAQ Page Content
              </Button>
            </form>
          </Form>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">FAQ Items</h3>
            <Button size="sm" variant="outline" onClick={addFaq} data-testid="button-add-faq-item">
              <Plus className="h-4 w-4 mr-1" />
              Add
            </Button>
          </div>
          <div className="space-y-4 max-h-[500px] overflow-y-auto">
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
            {faqItems.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No FAQ items yet. Click Add to create one.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
