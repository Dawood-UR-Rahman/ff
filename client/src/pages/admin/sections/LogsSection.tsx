import { useQuery } from "@tanstack/react-query";
import { FileText, AlertCircle, CheckCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { adminApi } from "@/lib/admin-api";
import type { Log } from "@shared/schema";

export default function LogsSection() {
  const { data: logs = [], isLoading } = useQuery<Log[]>({
    queryKey: ["/api/admin/logs"],
    queryFn: () => adminApi.getLogs(),
  });

  const getLevelBadge = (level: string) => {
    switch (level) {
      case "error":
        return <Badge variant="destructive">Error</Badge>;
      case "warning":
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">Warning</Badge>;
      default:
        return <Badge variant="secondary">Info</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">System Logs</h2>
        <p className="text-sm text-muted-foreground">Recent system activity and events</p>
      </div>
      <Card className="p-6">
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading logs...</div>
        ) : logs.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">No logs found</div>
        ) : (
          <ScrollArea className="h-[600px]">
            <div className="space-y-2">
              {logs.map((log, index) => (
                <div
                  key={log._id || index}
                  className="flex items-start gap-3 p-3 rounded-lg border border-border bg-muted/30"
                  data-testid={`log-item-${index}`}
                >
                  <div className="mt-0.5">
                    {log.level === "error" ? (
                      <AlertCircle className="h-4 w-4 text-red-500" />
                    ) : (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm">{log.action}</span>
                      {getLevelBadge(log.level)}
                    </div>
                    {log.details && (
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">{log.details}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(log.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </Card>
    </div>
  );
}
