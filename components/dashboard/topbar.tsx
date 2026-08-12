"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  Search,
  Bell,
  Settings,
  User,
  LogOut,
  CreditCard,
  ChevronDown,
  Check,
  Sun,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { currentUser, notifications as mockNotifications } from "@/lib/mock-data";
import { getInitials } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { getCurrentUser } from "@/lib/auth-client";

interface TopbarProps {
  onMenuClick: () => void;
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const router = useRouter();
  const [user, setUser] = React.useState(currentUser);
  const unreadCount = mockNotifications.filter((n) => !n.read).length;

  React.useEffect(() => {
    getCurrentUser().then((res) => {
      if (res.success && res.data) {
        const d = res.data as {
          name?: string;
          email?: string;
          avatarUrl?: string | null;
          role?: string;
          plan?: string;
        };
        setUser((prev) => ({
          ...prev,
          name: d.name ?? prev.name,
          email: d.email ?? prev.email,
          avatarUrl: d.avatarUrl ?? prev.avatarUrl,
          role: (d.role as typeof prev.role) ?? prev.role,
          plan: (d.plan as typeof prev.plan) ?? prev.plan,
        }));
      }
    });
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    toast({
      title: "Déconnexion",
      description: "À bientôt !",
    });
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-xl lg:px-6">
      <button
        onClick={onMenuClick}
        className="rounded-md p-2 text-muted-foreground hover:bg-muted lg:hidden"
        aria-label="Menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile logo */}
      <Link href="/app/dashboard" className="lg:hidden">
        <Logo size="sm" showText={false} />
      </Link>

      {/* Search */}
      <div className="relative hidden flex-1 max-w-md sm:block">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Rechercher projets, membres, factures..."
          className="h-9 pl-9 bg-muted/50"
        />
        <kbd className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground md:block">
          ⌘K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="relative rounded-lg border border-border bg-card/50 p-2 text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {unreadCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 p-0">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <span className="text-sm font-semibold">Notifications</span>
              <Badge variant="glass" className="text-xs">
                {unreadCount} non lues
              </Badge>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {mockNotifications.slice(0, 4).map((n) => (
                <div
                  key={n.id}
                  className={`flex gap-3 border-b border-border p-3 last:border-0 hover:bg-muted/50 cursor-pointer ${
                    !n.read ? "bg-primary/5" : ""
                  }`}
                >
                  <div
                    className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                      n.type === "success"
                        ? "bg-success"
                        : n.type === "warning"
                        ? "bg-warning"
                        : n.type === "error"
                        ? "bg-destructive"
                        : "bg-primary"
                    }`}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="text-xs text-muted-foreground">{n.message}</p>
                  </div>
                </div>
              ))}
            </div>
            <DropdownMenuSeparator className="m-0" />
            <DropdownMenuItem className="justify-center text-sm text-primary">
              <Link href="/app/notifications" className="w-full text-center">
                Voir toutes les notifications
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-lg border border-border bg-card/50 py-1 pl-1 pr-2 transition-colors hover:bg-card">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatarUrl} alt={user.name} />
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <div className="hidden text-left sm:block">
                <p className="text-sm font-medium leading-none">
                  {user.name}
                </p>
                <p className="text-xs text-muted-foreground">Plan {user.plan}</p>
              </div>
              <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={user.avatarUrl} alt={user.name} />
                  <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/app/profile">
                <User className="h-4 w-4" />
                Mon profil
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/app/settings">
                <Settings className="h-4 w-4" />
                Paramètres
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/app/billing">
                <CreditCard className="h-4 w-4" />
                Facturation
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Sun className="h-4 w-4" />
              Thème : Sombre
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
              <LogOut className="h-4 w-4" />
              Déconnexion
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
