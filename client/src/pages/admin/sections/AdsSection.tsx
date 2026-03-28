import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Edit, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/admin-api";
import { insertAdSnippetSchema, type InsertAdSnippet, type AdSnippet } from "@shared/schema";

export default function AdsSection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [editingAd, setEditingAd] = useState<AdSnippet | null>(null);

  const { data: ads = [], isLoading } = useQuery<AdSnippet[]>({
    queryKey: ["/api/admin/ads"],
    queryFn: () => adminApi.getAds(),
  });

  const form = useForm<InsertAdSnippet>({
    resolver: zodResolver(insertAdSnippetSchema),
    defaultValues: { name: "", position: "header", code: "", isActive: true },
  });

  const openNew = () => {
    setEditingAd(null);
    form.reset({ name: "", position: "header", code: "", isActive: true });
    setShowDialog(true);
  };

  const openEdit = (ad: AdSnippet) => {
    setEditingAd(ad);
    form.reset({ name: ad.name, position: ad.position, code: ad.code, isActive: ad.isActive });
    setShowDialog(true);
  };

  const handleSave = async (data: InsertAdSnippet) => {
    try {
      if (editingAd) {
        await adminApi.updateAd(editingAd._id, data);
        toast({ title: "Ad updated" });
      } else {
        await adminApi.createAd(data);
        toast({ title: "Ad created" });
      }
      setShowDialog(false);
      setEditingAd(null);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ads"] });
    } catch (error) {
      toast({ title: "Failed to save ad", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminApi.deleteAd(id);
      toast({ title: "Ad deleted" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ads"] });
    } catch {
      toast({ title: "Failed to delete ad", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Ad Snippets</h2>
          <p className="text-sm text-muted-foreground">Manage advertising code snippets</p>
        </div>
        <Button onClick={openNew} data-testid="button-new-ad">
          <Plus className="h-4 w-4 mr-2" />
          New Ad
        </Button>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading ads...</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Position</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ads.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-12 text-muted-foreground">
                    No ads found
                  </TableCell>
                </TableRow>
              ) : (
                ads.map((ad) => (
                  <TableRow key={ad._id} data-testid={`ad-row-${ad._id}`}>
                    <TableCell className="font-medium">{ad.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{ad.position}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={ad.isActive ? "default" : "secondary"}>
                        {ad.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button size="icon" variant="ghost" onClick={() => openEdit(ad)} data-testid={`button-edit-ad-${ad._id}`}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => handleDelete(ad._id)} data-testid={`button-delete-ad-${ad._id}`}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingAd ? "Edit Ad" : "New Ad Snippet"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl><Input data-testid="input-ad-name" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="position"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Position</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-ad-position">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="header">Header</SelectItem>
                        <SelectItem value="footer">Footer</SelectItem>
                        <SelectItem value="sidebar">Sidebar</SelectItem>
                        <SelectItem value="in-content">In Content</SelectItem>
                        <SelectItem value="popup">Popup</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ad Code (HTML/JavaScript)</FormLabel>
                    <FormControl>
                      <Textarea rows={8} placeholder="<!-- Ad code here -->" data-testid="input-ad-code" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between">
                    <FormLabel>Active</FormLabel>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <div className="flex gap-2">
                <Button type="submit" className="flex-1" data-testid="button-save-ad">Save Ad</Button>
                <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
