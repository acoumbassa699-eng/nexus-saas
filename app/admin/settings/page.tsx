"use client";

import * as React from "react";
import { Save, Globe, Mail, CreditCard, Shield, Server, Workflow, Cpu } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { toast } from "@/hooks/use-toast";

export default function AdminSettingsPage() {
  const [settings, setSettings] = React.useState({
    registrationOpen: true,
    emailVerification: true,
    twoFactorRequired: false,
    maintenanceMode: false,
    stripeEnabled: true,
    googleOAuth: true,
    githubOAuth: true,
  });

  const onSave = () => {
    toast({
      title: "Paramètres sauvegardés",
      description: "La configuration de la plateforme a été mise à jour.",
      variant: "success",
    });
  };

  const toggle = (key: keyof typeof settings) =>
    setSettings({ ...settings, [key]: !settings[key] });

  // n8n engine status (read-only diagnostic — configuration is env-driven).
  const [engine, setEngine] = React.useState<{
    engine: string;
    n8nConfigured: boolean;
    n8nReachable: boolean;
    fallbackAvailable: boolean;
  } | null>(null);

  React.useEffect(() => {
    fetch("/api/automations/engine", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setEngine(json.data);
      })
      .catch(() => null);
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Paramètres de la plateforme"
        description="Configuration globale de Nexus."
      />

      <Tabs defaultValue="general">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 lg:w-fit">
          <TabsTrigger value="general" className="gap-1.5"><Globe className="h-3.5 w-3.5" />Général</TabsTrigger>
          <TabsTrigger value="auth" className="gap-1.5"><Shield className="h-3.5 w-3.5" />Auth</TabsTrigger>
          <TabsTrigger value="payments" className="gap-1.5"><CreditCard className="h-3.5 w-3.5" />Paiements</TabsTrigger>
          <TabsTrigger value="system" className="gap-1.5"><Server className="h-3.5 w-3.5" />Système</TabsTrigger>
          <TabsTrigger value="automation" className="gap-1.5"><Workflow className="h-3.5 w-3.5" />Automatisations</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>Configuration générale</CardTitle>
              <CardDescription>Paramètres globaux de la plateforme</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="site-name">Nom de la plateforme</Label>
                  <Input id="site-name" defaultValue="Nexus" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="support-email">Email de support</Label>
                  <Input id="support-email" type="email" defaultValue="support@nexus.io" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="api-url">URL de l'API</Label>
                  <Input id="api-url" defaultValue="https://api.nexus.io" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="app-url">URL de l'app</Label>
                  <Input id="app-url" defaultValue="https://app.nexus.io" />
                </div>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Inscriptions ouvertes</p>
                  <p className="text-sm text-muted-foreground">Autoriser les nouvelles inscriptions</p>
                </div>
                <Switch checked={settings.registrationOpen} onCheckedChange={() => toggle("registrationOpen")} />
              </div>
              <div className="flex justify-end">
                <Button variant="gradient" onClick={onSave}>
                  <Save className="h-4 w-4" />
                  Enregistrer
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="auth">
          <Card>
            <CardHeader>
              <CardTitle>Authentification</CardTitle>
              <CardDescription>Configuration de l'authentification</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              {[
                { key: "emailVerification", label: "Vérification email obligatoire", desc: "Les nouveaux utilisateurs doivent vérifier leur email" },
                { key: "twoFactorRequired", label: "2FA obligatoire", desc: "Forcer l'authentification à deux facteurs" },
                { key: "googleOAuth", label: "Connexion Google", desc: "Autoriser l'OAuth Google" },
                { key: "githubOAuth", label: "Connexion GitHub", desc: "Autoriser l'OAuth GitHub" },
              ].map((item) => (
                <React.Fragment key={item.key}>
                  <div className="flex items-center justify-between py-4">
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch
                      checked={settings[item.key as keyof typeof settings]}
                      onCheckedChange={() => toggle(item.key as keyof typeof settings)}
                    />
                  </div>
                  <Separator />
                </React.Fragment>
              ))}
              <div className="flex justify-end pt-4">
                <Button variant="gradient" onClick={onSave}>
                  <Save className="h-4 w-4" />
                  Enregistrer
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Paiements</CardTitle>
              <CardDescription>Configuration de Stripe et des paiements</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="stripe-key">Clé publique Stripe</Label>
                  <Input id="stripe-key" type="password" defaultValue="pk_live_••••••••••••••••" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stripe-secret">Clé secrète Stripe</Label>
                  <Input id="stripe-secret" type="password" defaultValue="sk_live_••••••••••••••••" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="webhook-secret">Secret webhook</Label>
                  <Input id="webhook-secret" type="password" defaultValue="whsec_••••••••••••" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Devise par défaut</Label>
                  <Input id="currency" defaultValue="EUR" />
                </div>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Paiements activés</p>
                  <p className="text-sm text-muted-foreground">Activer le système de paiement</p>
                </div>
                <Switch checked={settings.stripeEnabled} onCheckedChange={() => toggle("stripeEnabled")} />
              </div>
              <Button variant="gradient" onClick={onSave}>
                <Save className="h-4 w-4" />
                Enregistrer
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system">
          <Card>
            <CardHeader>
              <CardTitle>Système</CardTitle>
              <CardDescription>Paramètres système et maintenance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg border border-border p-4">
                  <p className="text-sm text-muted-foreground">Version</p>
                  <p className="text-lg font-bold">v2.4.1</p>
                </div>
                <div className="rounded-lg border border-border p-4">
                  <p className="text-sm text-muted-foreground">Environnement</p>
                  <p className="text-lg font-bold">Production</p>
                </div>
                <div className="rounded-lg border border-border p-4">
                  <p className="text-sm text-muted-foreground">Région</p>
                  <p className="text-lg font-bold">eu-west-1</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-center justify-between rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                <div>
                  <p className="text-sm font-medium text-destructive">Mode maintenance</p>
                  <p className="text-sm text-muted-foreground">Bloque l'accès à l'application pour les utilisateurs</p>
                </div>
                <Switch
                  checked={settings.maintenanceMode}
                  onCheckedChange={() => toggle("maintenanceMode")}
                />
              </div>
              <Button variant="gradient" onClick={onSave}>
                <Save className="h-4 w-4" />
                Enregistrer
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="automation">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-primary" />
                Moteur d'automatisation
              </CardTitle>
              <CardDescription>
                Configuration du moteur d'exécution des workflows. n8n est
                utilisé comme moteur de production lorsqu'il est configuré ;
                le moteur intégré prend le relais automatiquement sinon.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-border p-4">
                  <p className="text-sm text-muted-foreground">Moteur actif</p>
                  {engine ? (
                    <div className="mt-1 flex items-center gap-2">
                      <Badge variant={engine.engine === "n8n" ? "success" : "glass"}>
                        {engine.engine === "n8n" ? "n8n" : "Moteur intégré"}
                      </Badge>
                    </div>
                  ) : (
                    <p className="mt-1 text-lg font-bold">—</p>
                  )}
                </div>
                <div className="rounded-lg border border-border p-4">
                  <p className="text-sm text-muted-foreground">État n8n</p>
                  {engine ? (
                    <div className="mt-1 flex items-center gap-2">
                      <span
                        className={
                          "h-2 w-2 rounded-full " +
                          (engine.n8nReachable
                            ? "bg-success"
                            : engine.n8nConfigured
                            ? "bg-warning"
                            : "bg-muted-foreground")
                        }
                      />
                      <p className="text-lg font-bold">
                        {engine.n8nReachable
                          ? "Connecté"
                          : engine.n8nConfigured
                          ? "Injoignable"
                          : "Non configuré"}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-1 text-lg font-bold">—</p>
                  )}
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <h4 className="text-sm font-medium">Configuration</h4>
                <p className="text-sm text-muted-foreground">
                  Le moteur n8n se configure via les variables d'environnement
                  du serveur (lecture seule côté interface) :
                </p>
                <div className="rounded-lg bg-muted/50 p-4 font-mono text-xs space-y-1">
                  <p><span className="text-muted-foreground">N8N_BASE_URL=</span>https://n8n.exemple.com</p>
                  <p><span className="text-muted-foreground">N8N_API_KEY=</span>n8n_api_***</p>
                  <p><span className="text-muted-foreground">N8N_WEBHOOK_USER=</span>nexus</p>
                </div>
                <div className="rounded-lg border border-success/30 bg-success/5 p-4">
                  <p className="text-sm font-medium text-success">Bascule automatique</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Lorsque n8n est configuré mais injoignable, les exécutions
                    basculent vers le moteur intégré — aucun échec visible pour
                    les utilisateurs. Les quotas et l'historique restent unifiés.
                  </p>
                </div>
              </div>

              <Button variant="gradient" onClick={onSave}>
                <Save className="h-4 w-4" />
                Enregistrer
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
