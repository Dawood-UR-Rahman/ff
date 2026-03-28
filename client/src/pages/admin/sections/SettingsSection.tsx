import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, TestTube, Settings, Mail, Send, Eye, EyeOff } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/admin-api";
import {
  imapSettingsSchema, smtpSettingsSchema, appSettingsSchema,
  type InsertImapSettings, type InsertSmtpSettings, type InsertAppSettings,
} from "@shared/schema";

export default function SettingsSection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showImapPassword, setShowImapPassword] = useState(false);
  const [showSmtpPassword, setShowSmtpPassword] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [testEmailRecipient, setTestEmailRecipient] = useState("");
  const [sendingTestEmail, setSendingTestEmail] = useState(false);

  const { data: appSettings } = useQuery({
    queryKey: ["/api/admin/settings"],
    queryFn: () => adminApi.getAppSettings(),
  });

  const { data: imapSettings } = useQuery({
    queryKey: ["/api/admin/imap-settings"],
    queryFn: () => adminApi.getImapSettings(),
  });

  const { data: smtpSettings } = useQuery({
    queryKey: ["/api/admin/smtp-settings"],
    queryFn: () => adminApi.getSmtpSettings(),
  });

  const settingsForm = useForm<InsertAppSettings>({
    resolver: zodResolver(appSettingsSchema),
    defaultValues: { defaultRetentionDays: 5, emailSyncIntervalSeconds: 10, soundNotificationsEnabled: true },
    values: appSettings || undefined,
  });

  const imapForm = useForm<InsertImapSettings>({
    resolver: zodResolver(imapSettingsSchema),
    defaultValues: { host: "", port: 993, user: "", password: "", tls: true },
    values: imapSettings || undefined,
  });

  const smtpForm = useForm<InsertSmtpSettings>({
    resolver: zodResolver(smtpSettingsSchema),
    defaultValues: { host: "", port: 587, user: "", password: "", secure: true },
    values: smtpSettings || undefined,
  });

  const handleSaveAppSettings = async (data: InsertAppSettings) => {
    try {
      await adminApi.updateAppSettings(data);
      toast({ title: "App settings saved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
    } catch (error) {
      toast({ title: "Failed to save app settings", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    }
  };

  const handleSaveImap = async (data: InsertImapSettings) => {
    try {
      await adminApi.saveImapSettings(data);
      toast({ title: "IMAP settings saved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/imap-settings"] });
    } catch (error) {
      toast({ title: "Failed to save IMAP settings", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    }
  };

  const handleSaveSmtp = async (data: InsertSmtpSettings) => {
    try {
      await adminApi.saveSmtpSettings(data);
      toast({ title: "SMTP settings saved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/smtp-settings"] });
    } catch (error) {
      toast({ title: "Failed to save SMTP settings", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    }
  };

  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    try {
      await adminApi.testSmtp();
      toast({ title: "SMTP connection successful!" });
    } catch (error) {
      toast({ title: "SMTP test failed", description: error instanceof Error ? error.message : "Connection failed", variant: "destructive" });
    } finally {
      setTestingSmtp(false);
    }
  };

  const handleSendTestEmail = async () => {
    if (!testEmailRecipient.trim()) {
      toast({ title: "Please enter a recipient email address", variant: "destructive" });
      return;
    }
    setSendingTestEmail(true);
    try {
      await adminApi.sendTestEmail(testEmailRecipient);
      toast({ title: "Test email sent successfully!" });
      setTestEmailRecipient("");
    } catch (error) {
      toast({ title: "Failed to send test email", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    } finally {
      setSendingTestEmail(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Settings className="h-5 w-5" />
          App Settings
        </h3>
        <Form {...settingsForm}>
          <form onSubmit={settingsForm.handleSubmit(handleSaveAppSettings)} className="space-y-4">
            <FormField
              control={settingsForm.control}
              name="defaultRetentionDays"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Retention (Days)</FormLabel>
                  <FormControl>
                    <Input type="number" min={1} max={30} data-testid="input-retention-days" {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value))} />
                  </FormControl>
                  <FormDescription>How long to keep temporary emails (1-30 days)</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={settingsForm.control}
              name="emailSyncIntervalSeconds"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Sync Interval (Seconds)</FormLabel>
                  <FormControl>
                    <Input type="number" min={5} max={60} data-testid="input-sync-interval" {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value))} />
                  </FormControl>
                  <FormDescription>How often to check for new emails (5-60 seconds)</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={settingsForm.control}
              name="soundNotificationsEnabled"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between">
                  <FormLabel>Sound Notifications</FormLabel>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" data-testid="button-save-app-settings">
              <Save className="h-4 w-4 mr-2" />
              Save App Settings
            </Button>
          </form>
        </Form>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Mail className="h-5 w-5" />
          IMAP Configuration
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          These credentials are used by the standalone IMAP module. Save them here so they can be read from the database.
        </p>
        <Form {...imapForm}>
          <form onSubmit={imapForm.handleSubmit(handleSaveImap)} className="space-y-4">
            <FormField
              control={imapForm.control}
              name="host"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>IMAP Host</FormLabel>
                  <FormControl>
                    <Input placeholder="imap.example.com" data-testid="input-imap-host" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={imapForm.control}
              name="port"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Port</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="993" data-testid="input-imap-port" {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value))} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={imapForm.control}
              name="user"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input placeholder="user@example.com" data-testid="input-imap-user" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={imapForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showImapPassword ? "text" : "password"}
                        placeholder="Password"
                        data-testid="input-imap-password"
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full"
                        onClick={() => setShowImapPassword(!showImapPassword)}
                      >
                        {showImapPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={imapForm.control}
              name="tls"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between">
                  <FormLabel>Use TLS</FormLabel>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" data-testid="button-save-imap">
              <Save className="h-4 w-4 mr-2" />
              Save IMAP Settings
            </Button>
          </form>
        </Form>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Send className="h-5 w-5" />
          SMTP Configuration
        </h3>
        <Form {...smtpForm}>
          <form onSubmit={smtpForm.handleSubmit(handleSaveSmtp)} className="space-y-4">
            <FormField
              control={smtpForm.control}
              name="host"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>SMTP Host</FormLabel>
                  <FormControl>
                    <Input placeholder="smtp.example.com" data-testid="input-smtp-host" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={smtpForm.control}
              name="port"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Port</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="587" data-testid="input-smtp-port" {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value))} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={smtpForm.control}
              name="user"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input placeholder="user@example.com" data-testid="input-smtp-user" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={smtpForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showSmtpPassword ? "text" : "password"}
                        placeholder="Password"
                        data-testid="input-smtp-password"
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full"
                        onClick={() => setShowSmtpPassword(!showSmtpPassword)}
                      >
                        {showSmtpPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={smtpForm.control}
              name="secure"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between">
                  <FormLabel>Use Secure Connection</FormLabel>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
            <div className="flex gap-2">
              <Button type="submit" className="flex-1" data-testid="button-save-smtp">
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleTestSmtp}
                disabled={testingSmtp}
                data-testid="button-test-smtp"
              >
                <TestTube className={`h-4 w-4 mr-2 ${testingSmtp ? "animate-spin" : ""}`} />
                Test
              </Button>
            </div>
          </form>
        </Form>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Send Test Email</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Send a test email to verify your SMTP configuration is working correctly.
        </p>
        <div className="flex gap-2">
          <Input
            type="email"
            placeholder="recipient@example.com"
            value={testEmailRecipient}
            onChange={(e) => setTestEmailRecipient(e.target.value)}
            data-testid="input-test-email-recipient"
          />
          <Button
            onClick={handleSendTestEmail}
            disabled={sendingTestEmail || !testEmailRecipient.trim()}
            data-testid="button-send-test-email"
          >
            <Send className={`h-4 w-4 mr-2 ${sendingTestEmail ? "animate-spin" : ""}`} />
            {sendingTestEmail ? "Sending..." : "Send Test Email"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
