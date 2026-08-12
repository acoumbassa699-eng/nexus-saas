import Link from "next/link";
import { CreditCard, Plus, Download, Check, ArrowRight } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { paymentsWithInvoice as payments, paymentMethods } from "@/lib/mock-data";

const statusVariant: Record<string, "success" | "warning" | "destructive" | "default"> = {
  paid: "success",
  pending: "warning",
  failed: "destructive",
  refunded: "default",
};

const statusLabel: Record<string, string> = {
  paid: "Payé",
  pending: "En attente",
  failed: "Échoué",
  refunded: "Remboursé",
};

export default function PaymentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Paiements"
        description="Gérez vos paiements et méthodes de paiement."
        actions={
          <Button variant="gradient">
            <Plus className="h-4 w-4" />
            Ajouter une carte
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total dépensé"
          value="4 716 €"
          change="+12%"
          icon={CreditCard}
        />
        <StatCard
          label="Ce mois-ci"
          value="79 €"
          change="Abonnement Pro"
          icon={CreditCard}
        />
        <StatCard
          label="Prochaine facture"
          value="79 €"
          icon={CreditCard}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Méthodes de paiement</CardTitle>
          <CardDescription>Vos cartes enregistrées</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            {paymentMethods.map((method) => (
              <div
                key={method.id}
                className="relative flex items-center justify-between rounded-xl border border-border bg-card p-5"
              >
                {method.default && (
                  <Badge variant="success" className="absolute right-4 top-4 gap-1">
                    <Check className="h-3 w-3" />
                    Par défaut
                  </Badge>
                )}
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-14 items-center justify-center rounded-lg gradient-brand">
                    <CreditCard className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">•••• •••• •••• {method.last4}</p>
                    <p className="text-xs text-muted-foreground">
                      {method.brand.toUpperCase()} · Expire {method.expMonth}/{method.expYear}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm">Modifier</Button>
              </div>
            ))}
            <button className="flex min-h-[88px] items-center justify-center gap-2 rounded-xl border border-dashed border-border text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary">
              <Plus className="h-4 w-4" />
              Ajouter une méthode
            </button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Historique des paiements</CardTitle>
            <CardDescription>Tous vos paiements</CardDescription>
          </div>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" />
            Exporter
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Facture</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Méthode</TableHead>
                <TableHead>Montant</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell className="font-medium">{payment.invoiceId}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(payment.date).toLocaleDateString("fr-FR")}
                  </TableCell>
                  <TableCell className="text-sm">
                    {payment.method.brand.toUpperCase()} •••• {payment.method.last4}
                  </TableCell>
                  <TableCell className="font-medium">{payment.amount.toFixed(2)} €</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[payment.status]}>
                      {statusLabel[payment.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/app/billing?invoice=${payment.id}`}>
                        <Download className="h-3.5 w-3.5" />
                        Facture
                      </Link>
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
