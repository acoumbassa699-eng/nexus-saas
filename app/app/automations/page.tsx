"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap, Plus, Play, Pause, Trash2, Search, ArrowDown,
  RefreshCw, Clock, CheckCircle2, XCircle, SkipForward, Activity,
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
import { ConnectorLogo } from "@/components/dashboard/connector-logo";
import { WorkflowBuilder } from "@/components/dashboard/workflow-builder";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { connectors, connectorMap } from "@/lib/connectors/registry";
import type { AutomationWorkflow, WorkflowRun, WorkflowStep, WorkflowStatus, RunStatus } from "@/types/integrations";

const statusConfig: Record<WorkflowStatus, { label: string; variant: "success" | "warning" | "default" | "glass" }> = {
  active: { label: "Actif", variant: "success" },
  paused: { label: "En pause", variant: "warning" },
  draft: { label: "Brouillon", variant: "default" },
  archived: { label: "Archivé", variant: "glass" },
};

const runStatusConfig: Record<RunStatus, { label: string; icon: React.ElementType; color: string }> = {
  success: { label: "Succès", icon: CheckCircle2, color: "text-success" },
  failed: { label: "Échec", icon: XCircle, color: "text-destructive" },
  running: { label: "En cours", icon: Activity, color: "text-primary" },
  pending: { label: "En attente", icon: Clock, color: "text-muted-foreground" },
  skipped: { label: "Ignoré", icon: SkipForward, color: "text-muted-foreground" },
};

export default function AutomationsPage() {
  const [workflows, setWorkflows] = React.useState<AutomationWorkflow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState("");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [runs, setRuns] = React.useState<WorkflowRun[]>([]);
  const [runsLoading, setRunsLoading] = React.useState(false);
  const [testing, setTesting] = React.useState(false);
  const [builderOpen, setBuilderOpen] = React.useState(false);
  const [engine, setEngine] = React.useState<{
    engine: string;
    n8nReachable: boolean;
  } | null>(null);

  const loadWorkflows = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/automations", { cache: "no-store" });
      const json = await res.json();
      if (json.success) {
        setWorkflows(json.data.workflows);
        if (json.data.workflows.length > 0 && !selectedId) setSelectedId(json.data.workflows[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  React.useEffect(() => {
    loadWorkflows();
  }, [loadWorkflows]);

  // Fetch the active execution backend (n8n vs built-in) for the UI badge.
  React.useEffect(() => {
    fetch("/api/automations/engine", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setEngine(json.data);
      })
      .catch(() => null);
  }, []);

  const loadRuns = React.useCallback(async (id: string) => {
    setRunsLoading(true);
    try {
      const res = await fetch(`/api/automations/${id}/runs`, { cache: "no-store" });
      const json = await res.json();
      if (json.success) setRuns(json.data.runs);
    } finally {
      setRunsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (selectedId) loadRuns(selectedId);
  }, [selectedId, loadRuns]);

  const handleToggle = async (workflow: AutomationWorkflow) => {
    const newStatus: WorkflowStatus = workflow.status === "active" ? "paused" : "active";
    const res = await fetch(`/api/automations/${workflow.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    const json = await res.json();
    if (json.success) {
      toast({ title: newStatus === "active" ? "Workflow activé" : "Workflow mis en pause", variant: "success" });
      setWorkflows((prev) => prev.map((w) => w.id === workflow.id ? { ...w, status: newStatus } : w));
    } else {
      toast({ title: "Échec de la mise à jour", variant: "destructive" });
    }
  };

  const handleDelete = async (workflow: AutomationWorkflow) => {
    const res = await fetch(`/api/automations/${workflow.id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.success) {
      toast({ title: "Workflow supprimé", variant: "success" });
      setWorkflows((prev) => prev.filter((w) => w.id !== workflow.id));
      if (selectedId === workflow.id) setSelectedId(null);
    }
  };

  const handleTest = async (workflow: AutomationWorkflow) => {
    setTesting(true);
    try {
      const res = await fetch(`/api/automations/${workflow.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload: { test: true } }),
      });
      const json = await res.json();
      if (json.success) {
        toast({ title: "Exécution terminée", description: `Statut: ${json.data.status}`, variant: json.data.status === "failed" ? "destructive" : "success" });
        if (selectedId) loadRuns(selectedId);
        loadWorkflows();
      }
    } finally {
      setTesting(false);
    }
  };

  const handleCreateFromBuilder = async (wf: {
    name: string;
    description: string;
    steps: {
      tempId: string;
      stepType: "trigger" | "condition" | "action";
      connectorId: string | null;
      eventType: string | null;
      actionType: string | null;
      config: Record<string, unknown>;
    }[];
  }) => {
    const res = await fetch("/api/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: wf.name,
        description: wf.description,
        status: "draft",
        steps: wf.steps.map(({ tempId: _id, ...s }) => s),
      }),
    });
    const json = await res.json();
    if (json.success) {
      toast({ title: "Workflow créé", variant: "success" });
      loadWorkflows();
      setSelectedId(json.data.id);
    } else {
      toast({
        title: "Échec de la création",
        description: json.error ?? "Réessayez.",
        variant: "destructive",
      });
    }
  };

  const filtered = workflows.filter((w) => w.name.toLowerCase().includes(query.toLowerCase()));
  const selected = workflows.find((w) => w.id === selectedId);

  const stats = [
    { label: "Workflows actifs", value: workflows.filter((w) => w.status === "active").length, icon: Zap, color: "text-success" },
    { label: "Total workflows", value: workflows.length, icon: Activity, color: "text-primary" },
    { label: "Exécutions", value: workflows.reduce((sum, w) => sum + (w.runCount ?? 0), 0), icon: Play, color: "text-muted-foreground" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Automatisations"
        description="Créez des workflows qui connectent vos applications et exécutent vos tâches automatiquement."
        actions={
          <Button variant="gradient" onClick={() => setBuilderOpen(true)}>
            <Plus className="h-4 w-4" />
            Nouveau workflow
          </Button>
        }
      />

      {/* Engine status badge */}
      {engine && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className={cn("h-2 w-2 rounded-full", engine.n8nReachable ? "bg-success" : "bg-muted-foreground")} />
          Moteur d'exécution :{" "}
          <Badge variant={engine.n8nReachable ? "success" : "glass"}>
            {engine.engine === "n8n" ? "n8n" : "Moteur local"}
          </Badge>
          {!engine.n8nReachable && engine.engine === "builtin" && (
            <span className="text-muted-foreground/70">
              (n8n non configuré — bascule vers le moteur intégré)
            </span>
          )}
        </div>
      )}

      <WorkflowBuilder
        open={builderOpen}
        onOpenChange={setBuilderOpen}
        onCreate={handleCreateFromBuilder}
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        {/* Workflow list */}
        <Card className="glass">
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2"><Zap className="h-5 w-5 text-primary" />Mes workflows</CardTitle>
              </div>
              <div className="relative w-full sm:max-w-[200px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Rechercher..." className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)
            ) : filtered.length === 0 ? (
              <EmptyState title="Aucun workflow" description="Créez votre premier workflow pour automatiser vos tâches." />
            ) : (
              filtered.map((workflow, i) => {
                const connector = workflow.triggerConnectorId ? connectorMap[workflow.triggerConnectorId] : null;
                const isSelected = selectedId === workflow.id;
                return (
                  <motion.button
                    key={workflow.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => setSelectedId(workflow.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors",
                      isSelected ? "border-primary/50 bg-primary/5" : "border-border/60 bg-card/40 hover:border-border"
                    )}
                  >
                    {connector && <ConnectorLogo emoji={connector.logoEmoji} color={connector.color} name={connector.name} size="sm" />}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{workflow.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{workflow.runCount} exécutions</p>
                    </div>
                    <Badge variant={statusConfig[workflow.status].variant}>{statusConfig[workflow.status].label}</Badge>
                  </motion.button>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Detail + runs */}
        <Card className="glass">
          {selected ? (
            <>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle>{selected.name}</CardTitle>
                    {selected.description && <CardDescription className="mt-1">{selected.description}</CardDescription>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleToggle(selected)}>
                      {selected.status === "active" ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Activer</>}
                    </Button>
                    <Button size="sm" variant="gradient" onClick={() => handleTest(selected)} disabled={testing}>
                      {testing ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                      Tester
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDelete(selected)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Workflow steps visualization */}
                <div>
                  <h4 className="mb-3 text-sm font-semibold text-muted-foreground">Pipeline</h4>
                  <WorkflowStepsViz steps={selected.steps ?? []} />
                </div>

                {/* Execution history */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-muted-foreground">Historique d'exécution</h4>
                    <Button size="sm" variant="ghost" onClick={() => loadRuns(selected.id)}>
                      <RefreshCw className={cn("h-3.5 w-3.5", runsLoading && "animate-spin")} />
                    </Button>
                  </div>
                  {runsLoading ? (
                    <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
                  ) : runs.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">Aucune exécution enregistrée.</p>
                  ) : (
                    <div className="space-y-2">
                      <AnimatePresence>
                        {runs.slice(0, 8).map((run, i) => {
                          const cfg = runStatusConfig[run.status];
                          return (
                            <motion.div
                              key={run.id}
                              initial={{ opacity: 0, y: 4 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.03 }}
                              className="flex items-center gap-3 rounded-lg border border-border/50 bg-card/30 p-3"
                            >
                              <cfg.icon className={cn("h-4 w-4", cfg.color)} />
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium">{cfg.label}</p>
                                <p className="truncate text-xs text-muted-foreground">
                                  {run.errorMessage ?? formatRunPayload(run.triggerPayload)}
                                </p>
                              </div>
                              <div className="text-right text-xs text-muted-foreground">
                                <p>{run.durationMs != null ? `${run.durationMs}ms` : "—"}</p>
                                <p>{formatRelative(run.startedAt)}</p>
                              </div>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              </CardContent>
            </>
          ) : (
            <CardContent>
              <EmptyState
                icon={<Zap className="h-8 w-8" />}
                title="Sélectionnez un workflow"
                description="Choisissez un workflow dans la liste pour voir son pipeline et son historique d'exécution."
              />
            </CardContent>
          )}
        </Card>
      </div>

      {/* Connector reference */}
      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Plus className="h-5 w-5 text-primary" />Connecteurs disponibles</CardTitle>
          <CardDescription>Les services que vous pouvez utiliser comme déclencheurs ou actions.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {connectors.map((c) => (
              <div key={c.id} className="flex items-center gap-2 rounded-lg border border-border/60 bg-card/40 px-3 py-1.5">
                <ConnectorLogo emoji={c.logoEmoji} color={c.color} name={c.name} size="sm" />
                <span className="text-sm">{c.name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function WorkflowStepsViz({ steps }: { steps: WorkflowStep[] }) {
  if (steps.length === 0) {
    return <p className="py-4 text-center text-sm text-muted-foreground">Aucune étape configurée.</p>;
  }
  const sorted = [...steps].sort((a, b) => a.position - b.position);
  const typeConfig = {
    trigger: { label: "Déclencheur", color: "text-success", bg: "bg-success/10" },
    condition: { label: "Condition", color: "text-warning", bg: "bg-warning/10" },
    action: { label: "Action", color: "text-primary", bg: "bg-primary/10" },
  };
  return (
    <div className="space-y-0">
      {sorted.map((step, i) => {
        const connector = step.connectorId ? connectorMap[step.connectorId] : null;
        const cfg = typeConfig[step.stepType];
        const label = step.eventType ?? step.actionType ?? "—";
        return (
          <React.Fragment key={step.id}>
            <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-card/30 p-3">
              <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", cfg.bg)}>
                {connector ? (
                  <ConnectorLogo emoji={connector.logoEmoji} color={connector.color} name={connector.name} size="sm" />
                ) : (
                  <span className={cn("text-xs font-bold", cfg.color)}>{cfg.label.charAt(0)}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{connector?.name ?? cfg.label}</p>
                <p className="truncate text-xs text-muted-foreground">
                  <span className={cn("font-medium", cfg.color)}>{cfg.label}:</span> {label}
                </p>
              </div>
            </div>
            {i < sorted.length - 1 && (
              <div className="flex justify-center py-1"><ArrowDown className="h-4 w-4 text-muted-foreground/50" /></div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function formatRunPayload(payload: Record<string, unknown>): string {
  const entries = Object.entries(payload).slice(0, 2);
  return entries.map(([k, v]) => `${k}: ${String(v).slice(0, 30)}`).join(" · ") || "—";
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
