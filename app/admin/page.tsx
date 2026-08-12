import {
  Users,
  CreditCard,
  TrendingUp,
  Activity,
  DollarSign,
  UserCheck,
  AlertCircle,
  Server,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatCard } from "@/components/dashboard/stat-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { RevenueChart, UserGrowthChart } from "@/components/dashboard/charts";
import {
  adminStats,
  adminUsers,
  auditLogs,
  revenueData,
  userGrowthData,
} from "@/lib/mock-data";
import { getInitials } from "@/lib/utils";

const iconMap: Record<string, typeof Users> = {
  Users,
  CreditCard,
  TrendingUp,
  Activity,
  DollarSign,
  UserCheck,
};

const planLabels: Record<string, string> = {
  free: "Gratuit",
  pro: "Pro",
  business: "Business",
  enterprise: "Entreprise",
};

const statusVariant: Record<string, "success" | "warning" | "destructive" | "default"> = {
  active: "success",
  pending: "warning",
  suspended: "destructive",
};

const statusLabels: Record<string, string> = {
  active: "Actif",
  pending: "En attente",
  suspended: "Suspendu",
};

export default function AdminPage() {
  const stats = [
    { label: "Utilisateurs totaux", value: adminStats.totalUsers.toLocaleString("fr-FR"), change: "+12.5%", trend: "up" as const, icon: Users },
    { label: "Revenus mensuels", value: `${adminStats.monthlyRevenue.toLocaleString("fr-FR")} €`, change: "+8.2%", trend: "up" as const, icon: DollarSign },
    { label: "Abonnements actifs", value: adminStats.activeSubscriptions.toLocaleString("fr-FR"), change: "+5.1%", trend: "up" as const, icon: CreditCard },
    { label: "Taux de churn", value: `${adminStats.churnRate}%`, change: "-0.3%", trend: "down" as const, icon: TrendingUp },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vue d'ensemble"
        description="Tableau de bord administrateur de la plateforme Nexus."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            change={stat.change}
            trend={stat.trend}
            icon={stat.icon}
          />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenus</CardTitle>
            <CardDescription>Évolution mensuelle des revenus</CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueChart data={revenueData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Croissance utilisateurs</CardTitle>
            <CardDescription>Nouveaux utilisateurs par mois</CardDescription>
          </CardHeader>
          <CardContent>
            <UserGrowthChart data={userGrowthData} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Utilisateurs récents</CardTitle>
              <CardDescription>Derniers utilisateurs inscrits</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <a href="/admin/users">Voir tout</a>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Utilisateur</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead className="hidden md:table-cell">Statut</TableHead>
                  <TableHead className="hidden lg:table-cell">Inscrit le</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {adminUsers.slice(0, 5).map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={user.avatarUrl} alt={user.name} />
                          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="glass">{planLabels[user.plan]}</Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant={statusVariant[user.status]}>
                        {statusLabels[user.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString("fr-FR")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Logs système</CardTitle>
            <CardDescription>Activité récente</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex items-start gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Server className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{log.action}</p>
                  <p className="text-xs text-muted-foreground">{log.resource}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {log.ipAddress} · {new Date(log.createdAt).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: Server, label: "Statut serveur", value: "Opérationnel", variant: "success" as const },
          { icon: AlertCircle, label: "Alertes", value: "2 critiques", variant: "warning" as const },
          { icon: UserCheck, label: "Taux d'engagement", value: "87.4%", variant: "default" as const },
        ].map((item) => (
          <Card key={item.label} className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted">
              <item.icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <Badge variant={item.variant}>{item.value}</Badge>
              <p className="mt-1 text-sm text-muted-foreground">{item.label}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
