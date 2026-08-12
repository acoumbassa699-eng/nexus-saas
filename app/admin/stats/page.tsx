import { TrendingUp, TrendingDown, Users, DollarSign, Activity, Globe } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { RevenueChart, UserGrowthChart, BarChartCard } from "@/components/dashboard/charts";
import { adminStats, revenueData, userGrowthData, monthlyUsage } from "@/lib/mock-data";

export default function AdminStatsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Statistiques globales"
        description="Analyse approfondie des métriques de la plateforme."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Utilisateurs totaux" value={adminStats.totalUsers.toLocaleString("fr-FR")} change="+12.5%" trend="up" icon={Users} />
        <StatCard label="Revenu total" value={`${(adminStats.totalRevenue / 1000).toFixed(0)}k €`} change="+18.2%" trend="up" icon={DollarSign} />
        <StatCard label="Utilisateurs actifs" value={adminStats.activeUsers.toLocaleString("fr-FR")} change="+9.4%" trend="up" icon={Activity} />
        <StatCard label="Croissance" value={`${adminStats.growthRate}%`} change="+2.1%" trend="up" icon={TrendingUp} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Évolution des revenus</CardTitle>
            <CardDescription>Revenus mensuels (€)</CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueChart data={revenueData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Croissance des utilisateurs</CardTitle>
            <CardDescription>Total utilisateurs actifs</CardDescription>
          </CardHeader>
          <CardContent>
            <UserGrowthChart data={userGrowthData} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Utilisation API</CardTitle>
          <CardDescription>Appels API par mois (millions)</CardDescription>
        </CardHeader>
        <CardContent>
          <BarChartCard data={monthlyUsage} />
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Taux de rétention", value: "94.2%", change: "+1.2%", trend: "up" as const, icon: Users },
          { label: "NPS Score", value: "72", change: "+4", trend: "up" as const, icon: TrendingUp },
          { label: "Temps moyen session", value: "14m 32s", change: "+1m", trend: "up" as const, icon: Activity },
          { label: "Taux de rebond", value: "23.4%", change: "-2.1%", trend: "down" as const, icon: TrendingDown },
        ].map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Répartition géographique
          </CardTitle>
          <CardDescription>Top pays par utilisateurs</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { country: "🇫🇷 France", users: 45200, pct: 30 },
            { country: "🇺🇸 États-Unis", users: 32100, pct: 21 },
            { country: "🇩🇪 Allemagne", users: 18900, pct: 13 },
            { country: "🇬🇧 Royaume-Uni", users: 12400, pct: 8 },
            { country: "🇪🇸 Espagne", users: 9800, pct: 7 },
            { country: "🌍 Autres", users: 31834, pct: 21 },
          ].map((c) => (
            <div key={c.country}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="font-medium">{c.country}</span>
                <span className="text-muted-foreground">{c.users.toLocaleString("fr-FR")} · {c.pct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full gradient-brand" style={{ width: `${c.pct}%` }} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
