import { CreditCard, TrendingUp, Users, DollarSign } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatCard } from "@/components/dashboard/stat-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { BarChartCard } from "@/components/dashboard/charts";
import { adminStats, planDistribution, invoices } from "@/lib/mock-data";

const planColors: Record<string, string> = {
  Gratuit: "#64748b",
  Pro: "#8b5cf6",
  Business: "#3b82f6",
  Entreprise: "#ec4899",
};

export default function AdminSubscriptionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Abonnements"
        description="Gérez tous les abonnements de la plateforme."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Abonnements actifs" value="8 234" change="+5.1%" trend="up" icon={CreditCard} />
        <StatCard label="MRR" value="42 300 €" change="+8.2%" trend="up" icon={DollarSign} />
        <StatCard label="Churn rate" value="2.4%" change="-0.3%" trend="down" icon={TrendingUp} />
        <StatCard label="ARPU" value="5.14 €" change="+0.2%" trend="up" icon={Users} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Répartition par plan</CardTitle>
            <CardDescription>Nombre d'abonnés par offre</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChartCard data={planDistribution} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Détail par plan</CardTitle>
            <CardDescription>Répartition des abonnés</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {planDistribution.map((plan) => {
              const total = planDistribution.reduce((s, p) => s + p.value, 0);
              const pct = ((plan.value / total) * 100).toFixed(1);
              return (
                <div key={plan.name}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 font-medium">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: String(plan.color ?? planColors[plan.name]) }} />
                      {plan.name}
                    </span>
                    <span className="text-muted-foreground">{plan.value.toLocaleString("fr-FR")} · {pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: String(plan.color ?? planColors[plan.name]) }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Factures récentes</CardTitle>
          <CardDescription>Dernières transactions</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>N° Facture</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Montant</TableHead>
                <TableHead>Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.slice(0, 8).map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell className="font-medium">{inv.number}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(inv.createdAt).toLocaleDateString("fr-FR")}
                  </TableCell>
                  <TableCell className="font-medium">{inv.amount} €</TableCell>
                  <TableCell>
                    <Badge variant={inv.status === "paid" ? "success" : "warning"}>
                      {inv.status === "paid" ? "Payée" : "En attente"}
                    </Badge>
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
