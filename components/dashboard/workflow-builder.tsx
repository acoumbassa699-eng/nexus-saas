"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Trash2,
  ArrowDown,
  Sparkles,
  Loader2,
  Zap,
  GitBranch,
  Check,
  Wand2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ConnectorLogo } from "@/components/dashboard/connector-logo";
import { connectors, connectorMap } from "@/lib/connectors/registry";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type {
  WorkflowStep,
  StepType,
} from "@/types/integrations";

interface BuilderStep {
  tempId: string;
  stepType: StepType;
  connectorId: string | null;
  eventType: string | null;
  actionType: string | null;
  config: Record<string, unknown>;
}

export interface WorkflowBuilderSubmit {
  name: string;
  description: string;
  steps: BuilderStep[];
}

interface WorkflowBuilderProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (workflow: WorkflowBuilderSubmit) => Promise<void>;
}

const stepTypeConfig: Record<
  StepType,
  { label: string; icon: React.ElementType; color: string; bg: string }
> = {
  trigger: {
    label: "Déclencheur",
    icon: Zap,
    color: "text-success",
    bg: "bg-success/10",
  },
  condition: {
    label: "Condition",
    icon: GitBranch,
    color: "text-warning",
    bg: "bg-warning/10",
  },
  action: {
    label: "Action",
    icon: Plus,
    color: "text-primary",
    bg: "bg-primary/10",
  },
};

let tempIdCounter = 0;
function makeTempId(): string {
  tempIdCounter += 1;
  return `temp_${Date.now()}_${tempIdCounter}`;
}

function emptyStep(stepType: StepType): BuilderStep {
  return {
    tempId: makeTempId(),
    stepType,
    connectorId: null,
    eventType: null,
    actionType: null,
    config: {},
  };
}

export function WorkflowBuilder({
  open,
  onOpenChange,
  onCreate,
}: WorkflowBuilderProps) {
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [steps, setSteps] = React.useState<BuilderStep[]>([
    emptyStep("trigger"),
    emptyStep("action"),
  ]);
  const [aiText, setAiText] = React.useState("");
  const [aiLoading, setAiLoading] = React.useState(false);
  const [creating, setCreating] = React.useState(false);

  // Reset form when opened.
  React.useEffect(() => {
    if (open) {
      setName("");
      setDescription("");
      setSteps([emptyStep("trigger"), emptyStep("action")]);
      setAiText("");
    }
  }, [open]);

  const addStep = (stepType: StepType) => {
    setSteps((prev) => [...prev, emptyStep(stepType)]);
  };

  const removeStep = (tempId: string) => {
    setSteps((prev) => prev.filter((s) => s.tempId !== tempId));
  };

  const updateStep = (
    tempId: string,
    patch: Partial<BuilderStep>
  ) => {
    setSteps((prev) =>
      prev.map((s) => (s.tempId === tempId ? { ...s, ...patch } : s))
    );
  };

  const handleAiGenerate = async () => {
    if (!aiText.trim()) {
      toast({
        title: "Description vide",
        description: "Décrivez l'automatisation en langage naturel.",
        variant: "destructive",
      });
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch("/api/automations/generate-from-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: aiText }),
      });
      const json = await res.json();
      if (json.success && json.data?.suggestion) {
        const s = json.data.suggestion;
        if (!name) setName(s.name);
        if (!description) setDescription(s.description);
        setSteps(
          s.steps.map((step: Omit<WorkflowStep, "id" | "workflowId">) => ({
            tempId: makeTempId(),
            stepType: step.stepType,
            connectorId: step.connectorId,
            eventType: step.eventType,
            actionType: step.actionType,
            config: step.config ?? {},
          }))
        );
        toast({
          title: "Workflow suggéré",
          description: json.data.llmUsed
            ? "Généré par IA (LLM)."
            : "Suggestion générée — vérifiez et ajustez les étapes.",
          variant: "success",
        });
      } else {
        toast({
          title: "Génération impossible",
          description: json.error ?? "Réessayez avec une autre description.",
          variant: "destructive",
        });
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast({
        title: "Nom requis",
        description: "Donnez un nom à votre workflow.",
        variant: "destructive",
      });
      return;
    }
    const hasTrigger = steps.some((s) => s.stepType === "trigger");
    if (!hasTrigger) {
      toast({
        title: "Déclencheur manquant",
        description: "Le workflow doit commencer par un déclencheur.",
        variant: "destructive",
      });
      return;
    }
    setCreating(true);
    try {
      await onCreate({
        name: name.trim(),
        description: description.trim(),
        steps,
      });
      onOpenChange(false);
    } finally {
      setCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wand2 className="h-5 w-5 text-primary" />
            Créer un workflow
          </DialogTitle>
          <DialogDescription>
            Construisez votre automatisation : déclencheur, conditions et
            actions. Décrivez-la en mots pour une suggestion automatique.
          </DialogDescription>
        </DialogHeader>

        {/* AI generator */}
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
          <Label className="flex items-center gap-2 text-sm font-medium">
            <Sparkles className="h-4 w-4 text-primary" />
            Générateur par IA
          </Label>
          <p className="mt-1 text-xs text-muted-foreground">
            Décrivez votre automatisation en langage naturel (ex. : « Quand je
            reçois un email, crée une tâche et préviens mon équipe »).
          </p>
          <div className="mt-3 flex gap-2">
            <Textarea
              placeholder="Quand je reçois un email client, crée une tâche Notion et préviens mon équipe sur Slack..."
              value={aiText}
              onChange={(e) => setAiText(e.target.value)}
              className="min-h-[60px] flex-1"
            />
            <Button
              variant="gradient"
              onClick={handleAiGenerate}
              disabled={aiLoading}
              className="shrink-0"
            >
              {aiLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Générer
            </Button>
          </div>
        </div>

        {/* Name + description */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="wf-name">Nom du workflow</Label>
            <Input
              id="wf-name"
              placeholder="Ex. Notification de commit GitHub"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="wf-desc">Description</Label>
            <Input
              id="wf-desc"
              placeholder="Brève description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Pipeline</Label>
            <div className="flex gap-1">
              <Button size="sm" variant="ghost" onClick={() => addStep("condition")}>
                <GitBranch className="h-3.5 w-3.5" /> Condition
              </Button>
              <Button size="sm" variant="ghost" onClick={() => addStep("action")}>
                <Plus className="h-3.5 w-3.5" /> Action
              </Button>
            </div>
          </div>

          <AnimatePresence>
            {steps.map((step, idx) => (
              <React.Fragment key={step.tempId}>
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="rounded-xl border border-border/60 bg-card/40 p-4"
                >
                  <StepEditor
                    index={idx}
                    step={step}
                    onUpdate={(patch) => updateStep(step.tempId, patch)}
                    onRemove={
                      steps.length > 1
                        ? () => removeStep(step.tempId)
                        : undefined
                    }
                  />
                </motion.div>
                {idx < steps.length - 1 && (
                  <div className="flex justify-center">
                    <ArrowDown className="h-4 w-4 text-muted-foreground/50" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </AnimatePresence>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button variant="gradient" onClick={handleSubmit} disabled={creating}>
            {creating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            Créer le workflow
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function StepEditor({
  index,
  step,
  onUpdate,
  onRemove,
}: {
  index: number;
  step: BuilderStep;
  onUpdate: (patch: Partial<BuilderStep>) => void;
  onRemove?: () => void;
}) {
  const cfg = stepTypeConfig[step.stepType];
  const connector = step.connectorId ? connectorMap[step.connectorId] : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={cn("flex h-7 w-7 items-center justify-center rounded-lg", cfg.bg)}>
            <cfg.icon className={cn("h-3.5 w-3.5", cfg.color)} />
          </span>
          <span className="text-sm font-medium">
            Étape {index + 1} — {cfg.label}
          </span>
        </div>
        {onRemove && (
          <Button size="sm" variant="ghost" onClick={onRemove}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {/* Connector picker (hidden for conditions) */}
      {step.stepType !== "condition" && (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Service</Label>
          <Select
            value={step.connectorId ?? undefined}
            onValueChange={(v) => {
              const c = connectorMap[v];
              onUpdate({
                connectorId: v,
                // Reset event/action to the connector's first option.
                eventType:
                  step.stepType === "trigger" && c?.events[0]
                    ? c.events[0].id
                    : null,
                actionType:
                  step.stepType === "action" && c?.actions[0]
                    ? c.actions[0].id
                    : null,
              });
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Choisir un service..." />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {connectors.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  <div className="flex items-center gap-2">
                    <ConnectorLogo
                      emoji={c.logoEmoji}
                      color={c.color}
                      name={c.name}
                      size="sm"
                    />
                    {c.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Event picker (trigger only) */}
      {step.stepType === "trigger" && connector && (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Événement déclencheur</Label>
          <Select
            value={step.eventType ?? undefined}
            onValueChange={(v) => onUpdate({ eventType: v })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Choisir un événement..." />
            </SelectTrigger>
            <SelectContent>
              {connector.events.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Action picker (action only) */}
      {step.stepType === "action" && connector && (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Action à exécuter</Label>
          <Select
            value={step.actionType ?? undefined}
            onValueChange={(v) => onUpdate({ actionType: v })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Choisir une action..." />
            </SelectTrigger>
            <SelectContent>
              {connector.actions.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Condition expression (condition only) */}
      {step.stepType === "condition" && (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">
            Expression de condition
          </Label>
          <Input
            placeholder="ex. {{payload.status}} == 'success'"
            value={
              (step.config as { condition?: { expression?: string } }).condition
                ?.expression ?? ""
            }
            onChange={(e) =>
              onUpdate({
                config: {
                  ...step.config,
                  condition: {
                    expression: e.target.value,
                  },
                },
              })
            }
          />
          <p className="text-xs text-muted-foreground">
            Utilisez <code className="rounded bg-muted px-1">{"{{payload.x}}"}</code> pour
            référencer les données du déclencheur.
          </p>
        </div>
      )}

      {connector && step.stepType !== "condition" && (
        <Badge variant="glass" className="text-xs">
          {connector.name}
        </Badge>
      )}
    </div>
  );
}
