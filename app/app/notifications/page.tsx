"use client";

import * as React from "react";
import { CheckCheck } from "lucide-react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { notifications } from "@/lib/mock-data";
import { formatRelativeTime, cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

const typeColors: Record<string, string> = {
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-destructive",
  info: "bg-primary",
};

const typeLabels: Record<string, string> = {
  success: "Succès",
  warning: "Alerte",
  error: "Erreur",
  info: "Info",
};

export default function NotificationsPage() {
  const [items, setItems] = React.useState(notifications);
  const [filter, setFilter] = React.useState("all");

  const filtered = items.filter((n) => filter === "all" || n.type === filter);

  const markAllRead = () => {
    setItems(items.map((n) => ({ ...n, read: true })));
    toast({ title: "Tout marqué comme lu", variant: "success" });
  };

  const markRead = (id: string) => {
    setItems(items.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Restez informé des dernières activités."
        actions={
          <Button variant="outline" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4" />
            Tout marquer lu
          </Button>
        }
      />

      <div className="flex items-center gap-2">
        {["all", "info", "success", "warning", "error"].map((f) => (
          <Button
            key={f}
            variant={filter === f ? "outline" : "ghost"}
            size="sm"
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "Toutes" : typeLabels[f]}
          </Button>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {filtered.map((n) => (
              <div
                key={n.id}
                className={cn(
                  "flex items-start gap-4 p-4 transition-colors hover:bg-muted/30",
                  !n.read && "bg-primary/5"
                )}
              >
                <div className="relative mt-1">
                  <div className={cn("h-2.5 w-2.5 rounded-full", typeColors[n.type])} />
                  {!n.read && (
                    <div className={cn("absolute inset-0 animate-ping rounded-full opacity-50", typeColors[n.type])} />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{n.title}</p>
                    <Badge variant="glass" className="text-xs">{typeLabels[n.type]}</Badge>
                    {!n.read && <Badge variant="gradient" className="text-xs">Nouveau</Badge>}
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">{n.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{formatRelativeTime(n.createdAt)}</p>
                </div>
                {!n.read && (
                  <Button variant="ghost" size="sm" onClick={() => markRead(n.id)}>
                    Marquer lu
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
