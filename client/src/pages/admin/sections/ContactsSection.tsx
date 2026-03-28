import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2, CheckCheck, Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/admin-api";
import type { ContactSubmission } from "@shared/schema";

export default function ContactsSection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: contacts = [], isLoading } = useQuery<ContactSubmission[]>({
    queryKey: ["/api/admin/contacts"],
    queryFn: () => adminApi.getContacts(),
  });

  const handleMarkRead = async (id: string) => {
    try {
      await adminApi.markContactRead(id);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/contacts"] });
    } catch {
      toast({ title: "Failed to mark as read", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminApi.deleteContact(id);
      toast({ title: "Contact deleted" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/contacts"] });
    } catch {
      toast({ title: "Failed to delete contact", variant: "destructive" });
    }
  };

  const handleExport = () => {
    window.open("/api/admin/contacts/export", "_blank");
  };

  const unreadCount = contacts.filter((c) => !c.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Contact Submissions</h2>
          <p className="text-sm text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} unread messages` : "All messages read"}
          </p>
        </div>
        <Button variant="outline" onClick={handleExport} data-testid="button-export-contacts">
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading contacts...</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contacts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    No contact submissions
                  </TableCell>
                </TableRow>
              ) : (
                contacts.map((c) => (
                  <TableRow key={c._id} data-testid={`contact-row-${c._id}`}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell>{c.email}</TableCell>
                    <TableCell className="max-w-[200px] truncate">{c.subject}</TableCell>
                    <TableCell>
                      <Badge variant={c.isRead ? "secondary" : "default"}>
                        {c.isRead ? "Read" : "Unread"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {!c.isRead && (
                          <Button
                            size="icon" variant="ghost"
                            onClick={() => handleMarkRead(c._id)}
                            title="Mark as read"
                            data-testid={`button-mark-read-${c._id}`}
                          >
                            <CheckCheck className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          size="icon" variant="ghost"
                          onClick={() => handleDelete(c._id)}
                          data-testid={`button-delete-contact-${c._id}`}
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
    </div>
  );
}
