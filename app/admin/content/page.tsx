"use client";

import * as React from "react";
import { FileText, Plus, Search, Edit3, Trash2, Eye, MoreHorizontal } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/dashboard/page-header";
import { toast } from "@/hooks/use-toast";

const content = [
  { id: "1", title: "Guide de démarrage rapide", type: "Documentation", status: "published", views: 12400, updatedAt: "2026-08-10" },
  { id: "2", title: "Configuration des paiements Stripe", type: "Tutoriel", status: "published", views: 8200, updatedAt: "2026-08-08" },
  { id: "3", title: "API Reference v2", type: "Documentation", status: "published", views: 23100, updatedAt: "2026-08-11" },
  { id: "4", title: "Bonnes pratiques de sécurité", type: "Guide", status: "draft", views: 0, updatedAt: "2026-08-09" },
  { id: "5", title: "Migration vers la v2", type: "Guide", status: "published", views: 5400, updatedAt: "2026-07-30" },
  { id: "6", title: "FAQ Générale", type: "FAQ", status: "published", views: 18900, updatedAt: "2026-08-05" },
];

const statusVariant: Record<string, "success" | "warning" | "default"> = {
  published: "success",
  draft: "warning",
  archived: "default",
};

const statusLabels: Record<string, string> = {
  published: "Publié",
  draft: "Brouillon",
  archived: "Archivé",
};

export default function AdminContentPage() {
  const [search, setSearch] = React.useState("");

  const filtered = content.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gestion du contenu"
        description="Gérez la documentation, les tutoriels et le contenu de la plateforme."
        actions={
          <Button variant="gradient">
            <Plus className="h-4 w-4" />
            Nouveau contenu
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Articles publiés", value: "48", icon: FileText },
          { label: "Brouillons", value: "6", icon: Edit3 },
          { label: "Vues totales", value: "127k", icon: Eye },
        ].map((s) => (
          <Card key={s.label} className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted">
              <s.icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-sm text-muted-foreground">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Articles</CardTitle>
            <CardDescription>{content.length} articles</CardDescription>
          </div>
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Rechercher..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Titre</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="hidden md:table-cell">Vues</TableHead>
                <TableHead className="hidden lg:table-cell">Modifié</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.title}</TableCell>
                  <TableCell>
                    <Badge variant="glass">{item.type}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[item.status]}>
                      {statusLabels[item.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                    {item.views.toLocaleString("fr-FR")}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                    {new Date(item.updatedAt).toLocaleDateString("fr-FR")}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => toast({ title: "Édition", description: item.title })}>
                          <Edit3 className="h-4 w-4" />
                          Modifier
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toast({ title: "Aperçu", description: item.title })}>
                          <Eye className="h-4 w-4" />
                          Aperçu
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive focus:text-destructive">
                          <Trash2 className="h-4 w-4" />
                          Supprimer
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
