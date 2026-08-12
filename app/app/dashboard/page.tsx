import Link from "next/link";
import {
  DollarSign,
  Users,
  FolderKanban,
  TrendingUp,
  Plus,
  ArrowRight,
  Activity,
  CreditCard,
  UserPlus,
  FileText,
  Settings,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  RevenueChart,
  UserGrowthChart,
  PlanDistributionChart,
} from "@/components/dashboard/charts";
import {
  dashboardStats,
  revenueData,
  userGrowthData,
  planDistribution,
  recentActivity,
  currentUser,
} from "@/lib/mock-data";
import { formatRelativeTime, getInitials } from "@/lib/utils";

const activityIcons: Record<string, typeof Activity> = {
  update: Activity,
  create: Plus,
  invite: UserPlus,
  payment: CreditCard,
  archive: FileText,
};

const quickActions = [
  { title: "Nouveau projet", href: "/app/projects", icon: Plus, color: "from-violet-500 to-purple-500" },
  { title: "Inviter membre", href: "/app/team", icon: UserPlus, color: "from-blue-500 to-cyan-500" },
  { title: "Voir factures", href: "/app/billing", icon: FileText, color: "from-pink-500 to-rose-500" },
  { title: "Paramètres", href: "/app/settings", icon: Settings, color: "from-amber-500 to-orange-500" },
];

const iconMap: Record<string, typeof DollarSign> = {
  DollarSign,
  Users,
  FolderKanban,
  TrendingUp,
};

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title={`Bonjour, ${currentUser.name.split(" ")[0]} 👋`}
        description="Voici un aperçu de votre activité aujourd'hui."
        actions={
          <Button variant="gradient" asChild>
            <Link href="/app/projects">
              <Plus className="h-4 w-4" />
              Nouveau projet
            </Link>
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {dashboardStats.map((stat) => {
          const Icon = iconMap[stat.icon] ?? Activity;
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

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Revenus</CardTitle>
              <CardDescription>Évolution mensuelle (€)</CardDescription>
            </div>
            <Badge variant="success" className="gap-1">
              <TrendingUp className="h-3 w-3" />
              +12,5%
            </Badge>
          </CardHeader>
          <CardContent>
            <RevenueChart data={revenueData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Répartition des plans</CardTitle>
            <CardDescription>Utilisateurs par offre</CardDescription>
          </CardHeader>
          <CardContent>
            <PlanDistributionChart data={planDistribution} />
            <div className="mt-4 space-y-2">
              {planDistribution.map((plan) => (
                <div key={plan.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: plan.color as string }}
                    />
                    <span className="text-muted-foreground">{plan.name}</span>
                  </div>
                  <span className="font-medium">{plan.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Actions rapides</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <Link key={action.title} href={action.href}>
              <Card hover className="group flex items-center gap-4 p-4">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${action.color} shadow-lg`}
                >
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{action.title}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* User growth */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Croissance des utilisateurs</CardTitle>
            <CardDescription>Nouveaux utilisateurs par mois</CardDescription>
          </CardHeader>
          <CardContent>
            <UserGrowthChart data={userGrowthData} />
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card>
          <CardHeader>
            <CardTitle>Activité récente</CardTitle>
            <CardDescription>Dernières actions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentActivity.map((activity) => {
              const Icon = activityIcons[activity.type] ?? Activity;
              return (
                <div key={activity.id} className="flex gap-3">
                  <div className="relative">
                    {activity.avatar ? (
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={activity.avatar} alt={activity.user} />
                        <AvatarFallback>{getInitials(activity.user)}</AvatarFallback>
                      </Avatar>
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 pb-4 border-b border-border last:border-0 last:pb-0">
                    <p className="text-sm">
                      <span className="font-medium">{activity.user}</span>{" "}
                      <span className="text-muted-foreground">{activity.action}</span>{" "}
                      <span className="font-medium">{activity.target}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatRelativeTime(activity.time)}
                    </p>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
