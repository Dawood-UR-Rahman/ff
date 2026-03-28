import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, Database, Trash2, RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/admin-api";
import { storageSettingsSchema, type InsertStorageSettings } from "@shared/schema";

export default function StorageSection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [cleaningStorage, setCleaningStorage] = useState(false);

  const { data: settings } = useQuery({
    queryKey: ["/api/admin/storage-settings"],
    queryFn: () => adminApi.getStorageSettings(),
  });

  const { data: subscribers = [] } = useQuery({
    queryKey: ["/api/admin/newsletter-subscribers"],
    queryFn: () => adminApi.getNewsletterSubscribers(),
  });

  const form = useForm<InsertStorageSettings>({
    resolver: zodResolver(storageSettingsSchema),
    defaultValues: { autoDeleteEnabled: true, autoDeleteDays: 7, maxStorageEmails: 10000, maxStorageMessages: 50000 },
    values: settings || undefined,
  });

  const handleSave = async (data: InsertStorageSettings) => {
    try {
      await adminApi.updateStorageSettings(data);
      toast({ title: "Storage settings saved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/storage-settings"] });
    } catch (error) {
      toast({ title: "Failed to save storage settings", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    }
  };

  const handleCleanup = async () => {
    setCleaningStorage(true);
    try {
      const data = await adminApi.cleanupStorage();
      toast({ title: `Cleanup complete: ${data.deletedMailboxes || 0} mailboxes, ${data.deletedMessages || 0} messages removed` });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/storage-settings"] });
    } catch (error) {
      toast({ title: "Failed to cleanup storage", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    } finally {
      setCleaningStorage(false);
    }
  };

  const handleDeleteSubscriber = async (id: string) => {
    try {
      await adminApi.deleteNewsletterSubscriber(id);
      toast({ title: "Subscriber deleted" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/newsletter-subscribers"] });
    } catch {
      toast({ title: "Failed to delete subscriber", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Storage Management</h2>
        <p className="text-sm text-muted-foreground">Manage email storage and newsletter subscribers</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Database className="h-5 w-5" />
            Storage Settings
          </h3>
          {settings && (
            <div className="mb-4 p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">
                Current: <span className="font-medium">{settings.currentEmailCount || 0}</span> mailboxes,{" "}
                <span className="font-medium">{settings.currentMessageCount || 0}</span> messages
              </p>
            </div>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
              <FormField
                control={form.control}
                name="autoDeleteEnabled"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between">
                    <FormLabel>Auto Delete Enabled</FormLabel>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="autoDeleteDays"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Auto Delete After (Days)</FormLabel>
                    <FormControl>
                      <Input
                        type="number" min={1}
                        data-testid="input-auto-delete-days"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormDescription>Delete mailboxes older than this many days</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="maxStorageEmails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max Stored Mailboxes</FormLabel>
                    <FormControl>
                      <Input
                        type="number" min={0}
                        data-testid="input-max-emails"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="maxStorageMessages"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max Stored Messages</FormLabel>
                    <FormControl>
                      <Input
                        type="number" min={0}
                        data-testid="input-max-messages"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" data-testid="button-save-storage">
                <Save className="h-4 w-4 mr-2" />
                Save Settings
              </Button>
            </form>
          </Form>
          <div className="mt-4 pt-4 border-t border-border">
            <h4 className="text-sm font-medium mb-2">Manual Cleanup</h4>
            <p className="text-xs text-muted-foreground mb-3">
              This will permanently delete all mailboxes and messages.
            </p>
            <Button
              variant="destructive"
              onClick={handleCleanup}
              disabled={cleaningStorage}
              className="w-full"
              data-testid="button-cleanup-storage"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${cleaningStorage ? "animate-spin" : ""}`} />
              {cleaningStorage ? "Cleaning..." : "Run Cleanup"}
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Newsletter Subscribers</h3>
          <p className="text-sm text-muted-foreground mb-4">{subscribers.length} subscriber(s)</p>
          {subscribers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No subscribers yet</div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {subscribers.map((s: any) => (
                <div
                  key={s._id}
                  className="flex items-center justify-between p-2 rounded-lg border border-border"
                  data-testid={`subscriber-row-${s._id}`}
                >
                  <div>
                    <p className="text-sm font-medium">{s.email}</p>
                    <Badge variant={s.isActive ? "default" : "secondary"} className="text-xs">
                      {s.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <Button
                    size="icon" variant="ghost"
                    onClick={() => handleDeleteSubscriber(s._id)}
                    data-testid={`button-delete-subscriber-${s._id}`}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
