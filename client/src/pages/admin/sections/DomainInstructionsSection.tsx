import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/admin-api";
import { domainInstructionsSchema, type InsertDomainInstructions } from "@shared/schema";

export default function DomainInstructionsSection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: instructions } = useQuery({
    queryKey: ["/api/domain-instructions"],
    queryFn: () => adminApi.getDomainInstructions(),
  });

  const form = useForm<InsertDomainInstructions>({
    resolver: zodResolver(domainInstructionsSchema),
    defaultValues: { content: "" },
    values: instructions || undefined,
  });

  const handleSave = async (data: InsertDomainInstructions) => {
    try {
      await adminApi.updateDomainInstructions(data);
      toast({ title: "Domain instructions saved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/domain-instructions"] });
    } catch (error) {
      toast({ title: "Failed to save domain instructions", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Domain Instructions</h2>
        <p className="text-sm text-muted-foreground">Provide DNS setup instructions for custom domains</p>
      </div>
      <Card className="p-6 max-w-2xl">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Info className="h-5 w-5" />
          Setup Instructions
        </h3>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Instructions Content</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={12}
                      placeholder="Enter DNS setup instructions for custom domain users..."
                      data-testid="input-domain-instructions"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    These instructions will be shown to users when they add a custom domain. You can use HTML or Markdown.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" data-testid="button-save-instructions">
              <Save className="h-4 w-4 mr-2" />
              Save Instructions
            </Button>
          </form>
        </Form>
      </Card>
    </div>
  );
}
