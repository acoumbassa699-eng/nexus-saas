"use client";

import * as React from "react";
import { Check, Download, Crown, Sparkles, Loader2 } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/dashboard/page-header";
import { plans as pricingPlans, getPlan } from "@/lib/data";
import { invoicesWithDescription as invoices, currentUser } from "@/lib/mock-data";
import { toast } from "@/hooks/use-toast";

export default function BillingPage() {
  const [annual, setAnnual] = React.useState(true);
  const [loadingPlan, setLoadingPlan] = React.useState<string | null>(null);
  const [portalLoading, setPortalLoading] = React.useState(false);

  const currentPlan = getPlan(currentUser.plan);

  // Initiate a Stripe Checkout session for a plan upgrade.
  const handlePlanChange = async (planId: string, planName: string) => {
    setLoadingPlan(planId);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, billingCycle: annual ? "annual" : "monthly" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error ?? "Erreur");
      }
      // Stripe mode returns a URL to redirect to; mock mode returns the billing page.
      if (data.data?.url) {
        window.location.href = data.data.url;
        return;
      }
      toast({
        title: "Changement de plan",
        description: `Vous passez au plan ${planName}.`,
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Erreur",
        description: err instanceof Error ? err.message : "Échec du changement de plan.",
        variant: "destructive",
      });
    } finally {
      setLoadingPlan(null);
    }
  };

  // Open the Stripe Customer Portal for self-service subscription management.
  const handlePortal = async () => {
    setPortalLoading(true);
    try {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error ?? "Erreur");
      }
      if (data.data?.url) {
        window.location.href = data.data.url;
      }
    } catch (err) {
      toast({
        title: "Erreur",
        description: err instanceof Error ? err.message : "Échec de l'ouverture du portail.",
        variant: "destructive",
      });
    } finally {
      setPortalLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Facturation"
        description="Gérez votre abonnement, vos factures et vos méthodes de paiement."
      />

      {/* Current plan */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              Abonnement actuel
              {currentPlan?.popular && (
                <Badge variant="gradient" className="gap-1">
                  <Crown className="h-3 w-3" />
                  Pro
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              Votre plan actuel et ses détails
            </CardDescription>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold">{currentPlan?.monthlyPrice ?? 0}€<span className="text-sm font-normal text-muted-foreground">/mois</span></p>
            <p className="text-sm text-muted-foreground">Renouvellement le 15 sept. 2026</p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-6">
              <div>
                <p className="text-sm text-muted-foreground">Projets utilisés</p>
                <p className="text-sm font-medium">7 / 50</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Membres</p>
                <p className="text-sm font-medium">8 / 25</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Stockage</p>
                <p className="text-sm font-medium">12 Go / 100 Go</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline">Annuler</Button>
              <Button variant="gradient" onClick={handlePortal} disabled={portalLoading}>
                {portalLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Gérer l'abonnement
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Plans */}
      <div>
        <div className="mb-6 flex items-center justify-center gap-4">
          <span className={`text-sm ${!annual ? "font-medium" : "text-muted-foreground"}`}>Mensuel</span>
          <Switch checked={annual} onCheckedChange={setAnnual} />
          <span className={`text-sm ${annual ? "font-medium" : "text-muted-foreground"}`}>
            Annuel
            <Badge variant="success" className="ml-2">-20%</Badge>
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          {pricingPlans.map((plan) => {
            const isCurrent = plan.id === currentUser.plan;
            const price = annual ? plan.annualPrice : plan.monthlyPrice;
            return (
              <Card
                key={plan.name}
                className={`relative flex flex-col ${
                  plan.popular ? "border-primary shadow-lg shadow-primary/10" : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge variant="gradient" className="gap-1">
                      <Sparkles className="h-3 w-3" />
                      Populaire
                    </Badge>
                  </div>
                )}
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="mt-4">
                    <span className="text-3xl font-bold">{price}€</span>
                    <span className="text-sm text-muted-foreground">/{annual ? "an" : "mois"}</span>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col">
                  <ul className="mb-6 flex-1 space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant={plan.popular ? "gradient" : "outline"}
                    className="w-full"
                    disabled={isCurrent || loadingPlan === plan.id}
                    onClick={() => handlePlanChange(plan.id, plan.name)}
                  >
                    {loadingPlan === plan.id ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Redirection...
                      </>
                    ) : isCurrent ? (
                      "Plan actuel"
                    ) : (
                      "Choisir"
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Invoices */}
      <Card>
        <CardHeader>
          <CardTitle>Factures</CardTitle>
          <CardDescription>Téléchargez vos factures passées</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>N° Facture</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Montant</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">{invoice.number}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(invoice.createdAt).toLocaleDateString("fr-FR")}
                  </TableCell>
                  <TableCell className="text-sm">{invoice.description}</TableCell>
                  <TableCell className="font-medium">{invoice.amount.toFixed(2)} €</TableCell>
                  <TableCell>
                    <Badge variant={invoice.status === "paid" ? "success" : "warning"}>
                      {invoice.status === "paid" ? "Payée" : "En attente"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toast({ title: "Téléchargement", description: `Facture ${invoice.id} téléchargée.` })}
                    >
                      <Download className="h-3.5 w-3.5" />
                      PDF
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
