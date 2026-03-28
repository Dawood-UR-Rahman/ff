import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Edit } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/admin-api";
import { insertPageContentSchema, type InsertPageContent, type PageContent } from "@shared/schema";

export default function PagesSection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [editingPage, setEditingPage] = useState<PageContent | null>(null);

  const { data: pages = [], isLoading } = useQuery<PageContent[]>({
    queryKey: ["/api/admin/pages"],
    queryFn: () => adminApi.getPages(),
  });

  const form = useForm<InsertPageContent>({
    resolver: zodResolver(insertPageContentSchema),
    defaultValues: { slug: "", title: "", content: "" },
  });

  const openEdit = (page: PageContent) => {
    setEditingPage(page);
    form.reset({ slug: page.slug, title: page.title, content: page.content });
    setShowDialog(true);
  };

  const handleSave = async (data: InsertPageContent) => {
    try {
      const slug = editingPage?.slug || data.slug;
      await adminApi.updatePage(slug, data);
      toast({ title: "Page content updated" });
      setShowDialog(false);
      setEditingPage(null);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pages"] });
    } catch (error) {
      toast({ title: "Failed to save page", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Page Content</h2>
        <p className="text-sm text-muted-foreground">Manage static page content (Terms, Privacy, etc.)</p>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading pages...</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Slug</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pages.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-12 text-muted-foreground">
                    No pages found
                  </TableCell>
                </TableRow>
              ) : (
                pages.map((page) => (
                  <TableRow key={page._id} data-testid={`page-row-${page._id}`}>
                    <TableCell className="font-medium">{page.slug}</TableCell>
                    <TableCell>{page.title}</TableCell>
                    <TableCell>
                      <Button
                        size="icon" variant="ghost"
                        onClick={() => openEdit(page)}
                        data-testid={`button-edit-page-${page._id}`}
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
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Page: {editingPage?.slug}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input data-testid="input-page-title" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content (HTML)</FormLabel>
                    <FormControl>
                      <Textarea rows={15} data-testid="input-page-content" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex gap-2">
                <Button type="submit" className="flex-1" data-testid="button-save-page">Save Page</Button>
                <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
