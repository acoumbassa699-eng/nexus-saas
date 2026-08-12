"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Plug, Search, CheckCircle2, AlertCircle, RefreshCw, Plus, Trash2, Zap,
} from "lucide-react";
import {
  Card, CardHeader, CardTitle, CardDescription, CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { ConnectorLogo, CategoryBadge } from "@/components/dashboard/connector-logo";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { Integration, ConnectorCategory } from "@/types/integrations";

interface AvailableConnector {
  id: string;
  name: string;
  category: ConnectorCategory;
  description: string;
  logoEmoji?: string;
  color?: string;
}

interface IntegrationsData {
  connected: Integration[];
  available: AvailableConnector[];
  total: number;
}

const statusConfig: Record<string, { label: string; variant: "success" | "warning" | "destructive" | "default" }> = {
  connected: { label: "Connecté", variant: "success" },
  disconnected: { label: "Déconnecté", variant: "default" },
  error: { label: "Erreur", variant: "destructive" },
  expired: { label: "Expiré", variant: "warning" },
  pending: { label: "En attente", variant: "warning" },
};

export default function IntegrationsPage() {
  return (
    <React.Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <IntegrationsContent />
    </React.Suspense>
  );
}

function IntegrationsContent() {
  const searchParams = useSearchParams();
  const [data, setData] = React.useState<IntegrationsData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [connectingId, setConnectingId] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");

  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/integrations", { cache: "no-store" });
      const json = await res.json();
      if (json.success) setData(json.data);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle OAuth callback result params.
  React.useEffect(() => {
    const connected = searchParams.get("connected");
    const err = searchParams.get("error");
    if (connected) {
      toast({ title: "Connexion réussie", description: `${connected} est maintenant connecté.`, variant: "success" });
      loadData();
    } else if (err) {
      toast({ title: "Échec de la connexion", description: err, variant: "destructive" });
    }
  }, [searchParams, loadData]);

  const handleConnect = async (connector: AvailableConnector) => {
    setConnectingId(connector.id);
    try {
      const res = await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectorId: connector.id, type: "oauth2" }),
      });
      const json = await res.json();
      if (json.success && json.data?.authorizeUrl) {
        window.location.href = json.data.authorizeUrl;
      } else {
        toast({ title: "Connexion impossible", description: json.error ?? "OAuth non configuré pour ce connecteur.", variant: "destructive" });
      }
    } finally {
      setConnectingId(null);
    }
  };

  const handleDisconnect = async (integration: Integration) => {
    const res = await fetch(`/api/integrations/${integration.id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.success) {
      toast({ title: "Intégration déconnectée", description: integration.name, variant: "success" });
      setData((prev) => prev ? { ...prev, connected: prev.connected.filter((i) => i.id !== integration.id) } : prev);
    } else {
      toast({ title: "Échec de la déconnexion", variant: "destructive" });
    }
  };

  const connectedCount = data?.connected.length ?? 0;
  const stats = [
    { label: "Connectées", value: connectedCount, icon: CheckCircle2, color: "text-success" },
    { label: "Disponibles", value: (data?.available.length ?? 0), icon: Plug, color: "text-primary" },
    { label: "En erreur", value: (data?.connected.filter((c) => c.status === "error").length ?? 0), icon: AlertCircle, color: "text-destructive" },
    { label: "Catalogue total", value: (data?.total ?? 0), icon: Zap, color: "text-muted-foreground" },
  ];

  const filteredAvailable = (data?.available ?? []).filter(
    (c) => c.name.toLowerCase().includes(query.toLowerCase()) || c.description.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Intégrations"
        description="Connectez vos applications et services externes en un seul endroit."
        actions={
          <Button variant="gradient" onClick={loadData} disabled={loading}>
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            Actualiser
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="glass">
              <CardContent className="flex items-center gap-3 p-4">
                <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg bg-muted", s.color)}>
                  <s.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold leading-none">{loading ? "…" : s.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Connected integrations */}
      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plug className="h-5 w-5 text-primary" />
            Applications connectées
          </CardTitle>
          <CardDescription>Vos services actuellement liés à votre compte Nexus.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
            </div>
          ) : connectedCount === 0 ? (
            <EmptyState
              icon={<Plug className="h-8 w-8" />}
              title="Aucune intégration connectée"
              description="Connectez votre première application ci-dessous pour commencer à automatiser."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {data!.connected.map((integration, i) => {
                const status = statusConfig[integration.status] ?? statusConfig.disconnected;
                return (
                  <motion.div
                    key={integration.id}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-card/40 p-4">
                      <ConnectorLogo emoji={integration.metadata?.emoji as string | undefined} color={integration.metadata?.color as string | undefined} name={integration.name} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-medium">{integration.name}</p>
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {integration.lastSyncedAt
                            ? `Synchronisé ${formatRelative(integration.lastSyncedAt)}`
                            : "Jamais synchronisé"}
                        </p>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => handleDisconnect(integration)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Available connectors */}
      <Card className="glass">
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-primary" />
                Applications disponibles
              </CardTitle>
              <CardDescription>Parcourez et connectez de nouveaux services.</CardDescription>
            </div>
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Rechercher une application..." className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
            </div>
          ) : filteredAvailable.length === 0 ? (
            <EmptyState title="Aucune application trouvée" description="Essayez un autre terme de recherche." />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAvailable.map((connector, i) => (
                <motion.div
                  key={connector.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  whileHover={{ y: -2 }}
                  className="group flex flex-col rounded-xl border border-border/60 bg-card/40 p-4 transition-colors hover:border-primary/40"
                >
                  <div className="flex items-start gap-3">
                    <ConnectorLogo emoji={connector.logoEmoji} color={connector.color} name={connector.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{connector.name}</p>
                      <CategoryBadge category={connector.category} className="mt-1" />
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-2 flex-1 text-xs text-muted-foreground">{connector.description}</p>
                  <Button
                    size="sm"
                    variant="gradient"
                    className="mt-3 w-full"
                    disabled={connectingId === connector.id}
                    onClick={() => handleConnect(connector)}
                  >
                    {connectingId === connector.id ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    Connecter
                  </Button>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "à l'instant";
  if (mins < 60) return `il y a ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  return `il y a ${days} j`;
}
