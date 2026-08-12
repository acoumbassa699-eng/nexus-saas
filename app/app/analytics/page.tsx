import {
  TrendingUp,
  Users,
  MousePointerClick,
  Eye,
  Globe,
  Smartphone,
  Monitor,
} from "lucide-react";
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
import {
  UserGrowthChart,
  BarChartCard,
} from "@/components/dashboard/charts";
import { userGrowthData, monthlyUsage, dashboardStats } from "@/lib/mock-data";

const trafficSources = [
  { source: "Recherche organique", visits: 4520, percentage: 42 },
  { source: "Direct", visits: 2340, percentage: 22 },
  { source: "Réseaux sociaux", visits: 1870, percentage: 17 },
  { source: "Email", visits: 980, percentage: 9 },
  { source: "Référents", visits: 1060, percentage: 10 },
];

const devices = [
  { name: "Desktop", value: 58, icon: Monitor },
  { name: "Mobile", value: 34, icon: Smartphone },
  { name: "Tablette", value: 8, icon: Globe },
];

const iconMap: Record<string, typeof TrendingUp> = {
  TrendingUp,
  Users,
  MousePointerClick,
  Eye,
};

export default function AnalyticsPage() {
  const stats = [
    { ...dashboardStats[0], label: "Visites totales", value: "48 320", icon: "Eye" },
    { ...dashboardStats[1], label: "Utilisateurs uniques", value: "12 450", icon: "Users" },
    { label: "Taux de clic", value: "3,8%", change: "+0,5%", trend: "up" as const, icon: "MousePointerClick" },
    { label: "Taux de conversion", value: "2,1%", change: "+0,3%", trend: "up" as const, icon: "TrendingUp" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytique"
        description="Suivez les performances et l'engagement de votre compte."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = iconMap[stat.icon] ?? TrendingUp;
          return (
            <StatCard
              key={stat.label}
              label={stat.label}
              value={stat.value}
              change={stat.change}
              trend={stat.trend}
              icon={Icon}
            />
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Croissance des utilisateurs</CardTitle>
            <CardDescription>Nouveaux utilisateurs par mois</CardDescription>
          </CardHeader>
          <CardContent>
            <UserGrowthChart data={userGrowthData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Utilisation mensuelle</CardTitle>
            <CardDescription>API calls et actions</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChartCard data={monthlyUsage} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Sources de trafic</CardTitle>
            <CardDescription>D'où viennent vos visiteurs</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {trafficSources.map((src) => (
              <div key={src.source}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium">{src.source}</span>
                  <span className="text-muted-foreground">
                    {src.visits.toLocaleString("fr-FR")} · {src.percentage}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full gradient-brand"
                    style={{ width: `${src.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Appareils</CardTitle>
            <CardDescription>Répartition par type</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {devices.map((device) => (
              <div key={device.name} className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted">
                  <device.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{device.name}</span>
                    <span className="text-muted-foreground">{device.value}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full gradient-brand"
                      style={{ width: `${device.value}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
