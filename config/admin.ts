import {
  LayoutDashboard,
  Users,
  CreditCard,
  BarChart3,
  ScrollText,
  Settings,
  FileText,
  Shield,
  type LucideIcon,
} from "lucide-react";

export interface AdminNavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

export const adminNav: AdminNavItem[] = [
  { title: "Vue d'ensemble", href: "/admin", icon: LayoutDashboard },
  { title: "Utilisateurs", href: "/admin/users", icon: Users, badge: "150k" },
  { title: "Abonnements", href: "/admin/subscriptions", icon: CreditCard },
  { title: "Statistiques", href: "/admin/stats", icon: BarChart3 },
  { title: "Logs système", href: "/admin/logs", icon: ScrollText },
  { title: "Contenu", href: "/admin/content", icon: FileText },
  { title: "Paramètres", href: "/admin/settings", icon: Settings },
];
