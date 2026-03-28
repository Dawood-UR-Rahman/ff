import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, Gauge } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/admin-api";
import { domainLimitsSchema, type InsertDomainLimits } from "@shared/schema";

export default function DomainLimitsSection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: limits } = useQuery({
    queryKey: ["/api/admin/domain-limits"],
    queryFn: () => adminApi.getDomainLimits(),
  });

  const form = useForm<InsertDomainLimits>({
    resolver: zodResolver(domainLimitsSchema),
    defaultValues: { maxFreeCustomDomains: 1, limitMessage: "Please purchase a plan to add more custom domains." },
    values: limits || undefined,
  });

  const handleSave = async (data: InsertDomainLimits) => {
    try {
      await adminApi.updateDomainLimits(data);
      toast({ title: "Domain limits saved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/domain-limits"] });
    } catch (error) {
      toast({ title: "Failed to save domain limits", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Domain Limits</h2>
        <p className="text-sm text-muted-foreground">Configure how many custom domains users can add</p>
      </div>
      <Card className="p-6 max-w-lg">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Gauge className="h-5 w-5" />
          Domain Limit Settings
        </h3>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
            <FormField
              control={form.control}
              name="maxFreeCustomDomains"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Max Free Custom Domains</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={0}
                      data-testid="input-max-free-domains"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value))}
                    />
                  </FormControl>
                  <FormDescription>Maximum number of custom domains free users can add (0 = no limit)</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="limitMessage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Limit Message</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Message shown when limit is reached"
                      data-testid="input-limit-message"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Message displayed to users when they reach their domain limit</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" data-testid="button-save-domain-limits">
              <Save className="h-4 w-4 mr-2" />
              Save Domain Limits
            </Button>
          </form>
        </Form>
      </Card>
    </div>
  );
}
