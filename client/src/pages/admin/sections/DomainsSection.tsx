import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Star, Check, Globe } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import { insertDomainSchema, type InsertDomain, type Domain } from "@shared/schema";

export default function DomainsSection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddDialog, setShowAddDialog] = useState(false);

  const { data: domains = [], isLoading } = useQuery<Domain[]>({
    queryKey: ["/api/admin/domains"],
    queryFn: () => adminApi.getDomains(),
  });

  const form = useForm<InsertDomain>({
    resolver: zodResolver(insertDomainSchema),
    defaultValues: { name: "" },
  });

  const handleAdd = async (data: InsertDomain) => {
    try {
      await adminApi.createDomain(data);
      toast({ title: "Domain added successfully" });
      setShowAddDialog(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/domains"] });
    } catch (error) {
      toast({ title: "Failed to add domain", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminApi.deleteDomain(id);
      toast({ title: "Domain deleted" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/domains"] });
    } catch (error) {
      toast({ title: "Failed to delete domain", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await adminApi.setDefaultDomain(id);
      toast({ title: "Default domain updated" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/domains"] });
    } catch {
      toast({ title: "Failed to set default domain", variant: "destructive" });
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await adminApi.approveDomain(id);
      toast({ title: "Domain approved" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/domains"] });
    } catch {
      toast({ title: "Failed to approve domain", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Domain Management</h2>
          <p className="text-sm text-muted-foreground">Manage system and custom email domains</p>
        </div>
        <Button onClick={() => setShowAddDialog(true)} data-testid="button-add-domain">
          <Plus className="h-4 w-4 mr-2" />
          Add Domain
        </Button>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading domains...</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Domain</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Default</TableHead>
                <TableHead>Retention</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {domains.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    No domains found
                  </TableCell>
                </TableRow>
              ) : (
                domains.map((d) => (
                  <TableRow key={d._id} data-testid={`domain-row-${d._id}`}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        {d.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={d.type === "system" ? "default" : "secondary"}>{d.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={d.isVerified ? "default" : "secondary"}>
                        {d.isVerified ? "Verified" : "Pending"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {d.isDefault && <Badge className="bg-yellow-500 hover:bg-yellow-600">Default</Badge>}
                    </TableCell>
                    <TableCell>{d.retentionDays ?? 5} days</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {!d.isVerified && (
                          <Button
                            size="sm" variant="outline"
                            onClick={() => handleApprove(d._id)}
                            data-testid={`button-approve-domain-${d._id}`}
                          >
                            <Check className="h-3 w-3 mr-1" />
                            Approve
                          </Button>
                        )}
                        {!d.isDefault && (
                          <Button
                            size="icon" variant="ghost"
                            onClick={() => handleSetDefault(d._id)}
                            title="Set as default"
                            data-testid={`button-set-default-${d._id}`}
                          >
                            <Star className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          size="icon" variant="ghost"
                          onClick={() => handleDelete(d._id)}
                          disabled={d.isDefault}
                          data-testid={`button-delete-domain-${d._id}`}
                        >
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

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Domain</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleAdd)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Domain Name</FormLabel>
                    <FormControl>
                      <Input placeholder="example.com" data-testid="input-domain-name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex gap-2">
                <Button type="submit" className="flex-1" data-testid="button-save-domain">
                  Add Domain
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
