import {
  LayoutDashboard,
  FolderKanban,
  Users,
  BarChart3,
  CreditCard,
  Receipt,
  Settings,
  LifeBuoy,
  BookOpen,
  Bell,
  Zap,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export interface SidebarItem {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

export interface SidebarSection {
  title: string;
  items: SidebarItem[];
}

export const sidebarSections: SidebarSection[] = [
  {
    title: "Général",
    items: [
      { title: "Tableau de bord", href: "/app/dashboard", icon: LayoutDashboard },
      { title: "Projets", href: "/app/projects", icon: FolderKanban },
      { title: "Équipe", href: "/app/team", icon: Users },
      { title: "Analytique", href: "/app/analytics", icon: BarChart3 },
    ],
  },
  {
    title: "Automatisation",
    items: [
      { title: "Intégrations", href: "/app/integrations", icon: Zap, badge: "Nouveau" },
      { title: "Automatisations", href: "/app/automations", icon: Workflow, badge: "Nouveau" },
    ],
  },
  {
    title: "Facturation",
    items: [
      { title: "Paiements", href: "/app/payments", icon: CreditCard },
      { title: "Facturation", href: "/app/billing", icon: Receipt },
    ],
  },
  {
    title: "Compte",
    items: [
      { title: "Notifications", href: "/app/notifications", icon: Bell },
      { title: "Paramètres", href: "/app/settings", icon: Settings },
    ],
  },
  {
    title: "Ressources",
    items: [
      { title: "Marketplace", href: "/marketplace", icon: BookOpen },
      { title: "Support", href: "/app/support", icon: LifeBuoy },
      { title: "Documentation", href: "/docs", icon: BookOpen },
    ],
  },
];
