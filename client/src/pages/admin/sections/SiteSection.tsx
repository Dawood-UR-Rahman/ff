import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, Globe, Upload } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/admin-api";
import { siteSettingsSchema, type InsertSiteSettings } from "@shared/schema";

export default function SiteSection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const { data: siteSettings } = useQuery({
    queryKey: ["/api/admin/site-settings"],
    queryFn: () => adminApi.getSiteSettings(),
  });

  const form = useForm<InsertSiteSettings>({
    resolver: zodResolver(siteSettingsSchema),
    defaultValues: { siteName: "", siteLogo: "", defaultMetaTitle: "", defaultMetaDescription: "" },
    values: siteSettings || undefined,
  });

  const handleSave = async (data: InsertSiteSettings) => {
    try {
      await adminApi.updateSiteSettings(data);
      toast({ title: "Site settings saved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/site-settings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/site-settings"] });
    } catch (error) {
      toast({ title: "Failed to save site settings", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
    if (!allowed.includes(file.type)) {
      toast({ title: "Invalid file type", description: "Please upload JPEG, PNG, GIF, or WebP images only", variant: "destructive" });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 5MB", variant: "destructive" });
      return;
    }
    setUploadingLogo(true);
    try {
      const url = await adminApi.uploadImage(file);
      form.setValue("siteLogo", url);
      toast({ title: "Logo uploaded successfully" });
    } catch (error) {
      toast({ title: "Failed to upload logo", variant: "destructive" });
    } finally {
      setUploadingLogo(false);
    }
  };

  const logoUrl = form.watch("siteLogo");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Site Settings</h2>
        <p className="text-sm text-muted-foreground">Configure your site's branding and SEO</p>
      </div>
      <Card className="p-6 max-w-2xl">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Globe className="h-5 w-5" />
          Branding &amp; SEO
        </h3>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
            <FormField
              control={form.control}
              name="siteName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Site Name</FormLabel>
                  <FormControl>
                    <Input placeholder="TempMail" data-testid="input-site-name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="siteLogo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Site Logo</FormLabel>
                  <FormControl>
                    <div className="space-y-2">
                      <Input placeholder="https://... or /uploads/..." data-testid="input-site-logo" {...field} />
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={uploadingLogo}
                          onClick={() => document.getElementById("logo-upload")?.click()}
                          data-testid="button-upload-logo"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          {uploadingLogo ? "Uploading..." : "Upload Logo"}
                        </Button>
                        <input
                          id="logo-upload"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleLogoUpload}
                        />
                        {logoUrl && (
                          <img src={logoUrl} alt="Site logo" className="h-8 w-auto rounded" />
                        )}
                      </div>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="defaultMetaTitle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Default Meta Title</FormLabel>
                  <FormControl>
                    <Input placeholder="TempMail - Free Temporary Email Service" data-testid="input-meta-title" {...field} />
                  </FormControl>
                  <FormDescription>Used as the default page title for SEO</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="defaultMetaDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Default Meta Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Create disposable email addresses instantly..."
                      data-testid="input-meta-description"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Used as the default page description for SEO</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" data-testid="button-save-site-settings">
              <Save className="h-4 w-4 mr-2" />
              Save Site Settings
            </Button>
          </form>
        </Form>
      </Card>
    </div>
  );
}
