"use client";

import * as React from "react";
import {
  User,
  Lock,
  Bell,
  Globe,
  Palette,
  Shield,
  Trash2,
  Save,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/dashboard/page-header";
import { currentUser } from "@/lib/mock-data";
import { getInitials } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const [notifications, setNotifications] = React.useState({
    email: true,
    push: true,
    weekly: true,
    security: true,
    marketing: false,
  });

  const onSave = () => {
    toast({
      title: "Paramètres sauvegardés",
      description: "Vos modifications ont été enregistrées.",
      variant: "success",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Paramètres"
        description="Gérez vos préférences et la configuration de votre compte."
      />

      <Tabs defaultValue="account">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 lg:w-fit">
          <TabsTrigger value="account" className="gap-1.5"><User className="h-3.5 w-3.5" />Compte</TabsTrigger>
          <TabsTrigger value="security" className="gap-1.5"><Lock className="h-3.5 w-3.5" />Sécurité</TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1.5"><Bell className="h-3.5 w-3.5" />Notifs</TabsTrigger>
          <TabsTrigger value="preferences" className="gap-1.5"><Palette className="h-3.5 w-3.5" />Préfs</TabsTrigger>
          <TabsTrigger value="danger" className="gap-1.5"><Shield className="h-3.5 w-3.5" />Avancé</TabsTrigger>
        </TabsList>

        {/* Account */}
        <TabsContent value="account">
          <Card>
            <CardHeader>
              <CardTitle>Profil</CardTitle>
              <CardDescription>Mettez à jour vos informations personnelles</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />
                  <AvatarFallback>{getInitials(currentUser.name)}</AvatarFallback>
                </Avatar>
                <div>
                  <Button variant="outline" size="sm">Changer l'avatar</Button>
                  <p className="mt-2 text-xs text-muted-foreground">JPG, PNG ou GIF. Max 2Mo.</p>
                </div>
              </div>
              <Separator />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom complet</Label>
                  <Input id="name" defaultValue={currentUser.name} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" defaultValue={currentUser.email} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company">Entreprise</Label>
                  <Input id="company" defaultValue="Nexus Inc." />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Poste</Label>
                  <Input id="role" defaultValue="Product Designer" />
                </div>
              </div>
              <div className="flex justify-end">
                <Button variant="gradient" onClick={onSave}>
                  <Save className="h-4 w-4" />
                  Enregistrer
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Sécurité</CardTitle>
              <CardDescription>Gérez votre mot de passe et l'authentification à deux facteurs</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="current-pass">Mot de passe actuel</Label>
                  <Input id="current-pass" type="password" placeholder="••••••••" />
                </div>
                <div />
                <div className="space-y-2">
                  <Label htmlFor="new-pass">Nouveau mot de passe</Label>
                  <Input id="new-pass" type="password" placeholder="••••••••" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-pass">Confirmer</Label>
                  <Input id="confirm-pass" type="password" placeholder="••••••••" />
                </div>
              </div>
              <Button variant="gradient" onClick={onSave}>Mettre à jour</Button>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Authentification à deux facteurs</p>
                  <p className="text-sm text-muted-foreground">Ajoutez une couche de sécurité supplémentaire</p>
                </div>
                <Switch />
              </div>
              <Separator />
              <div>
                <p className="mb-3 text-sm font-medium">Sessions actives</p>
                <div className="space-y-3">
                  {[
                    { device: "Chrome · macOS", location: "Paris, FR", current: true },
                    { device: "Safari · iPhone", location: "Paris, FR", current: false },
                  ].map((s) => (
                    <div key={s.device} className="flex items-center justify-between rounded-lg border border-border p-3">
                      <div>
                        <p className="text-sm font-medium">{s.device}</p>
                        <p className="text-xs text-muted-foreground">{s.location}</p>
                      </div>
                      {s.current ? (
                        <Badge variant="success">Cet appareil</Badge>
                      ) : (
                        <Button variant="ghost" size="sm">Déconnecter</Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Choisissez ce que vous voulez recevoir</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              {[
                { key: "email", label: "Notifications par email", desc: "Recevez les mises à jour par email" },
                { key: "push", label: "Notifications push", desc: "Notifications sur votre navigateur" },
                { key: "weekly", label: "Rapport hebdomadaire", desc: "Résumé de votre activité chaque semaine" },
                { key: "security", label: "Alertes de sécurité", desc: "Connexions suspectes, changements importants" },
                { key: "marketing", label: "Emails marketing", desc: "Nouveautés produits et offres" },
              ].map((item) => (
                <React.Fragment key={item.key}>
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch
                      checked={notifications[item.key as keyof typeof notifications]}
                      onCheckedChange={(v) =>
                        setNotifications({ ...notifications, [item.key]: v })
                      }
                    />
                  </div>
                  <Separator />
                </React.Fragment>
              ))}
              <div className="flex justify-end pt-4">
                <Button variant="gradient" onClick={onSave}>
                  <Save className="h-4 w-4" />
                  Enregistrer
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preferences */}
        <TabsContent value="preferences">
          <Card>
            <CardHeader>
              <CardTitle>Préférences</CardTitle>
              <CardDescription>Personnalisez votre expérience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Langue</Label>
                <Select defaultValue="fr">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fr">Français</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Español</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Fuseau horaire</Label>
                <Select defaultValue="paris">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paris">Europe/Paris (UTC+2)</SelectItem>
                    <SelectItem value="london">Europe/London (UTC+1)</SelectItem>
                    <SelectItem value="ny">America/New_York (UTC-4)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Devise</Label>
                <Select defaultValue="eur">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="eur">Euro (€)</SelectItem>
                    <SelectItem value="usd">Dollar US ($)</SelectItem>
                    <SelectItem value="gbp">Livre (£)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Thème</p>
                  <p className="text-sm text-muted-foreground">Apparence de l'interface</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm"><Globe className="h-3.5 w-3.5" />Sombre</Button>
                </div>
              </div>
              <Button variant="gradient" onClick={onSave}>
                <Save className="h-4 w-4" />
                Enregistrer
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Danger zone */}
        <TabsContent value="danger">
          <Card className="border-destructive/30">
            <CardHeader>
              <CardTitle className="text-destructive">Zone de danger</CardTitle>
              <CardDescription>Actions irréversibles sur votre compte</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div>
                  <p className="text-sm font-medium">Exporter mes données</p>
                  <p className="text-sm text-muted-foreground">Téléchargez toutes vos données (RGPD)</p>
                </div>
                <Button variant="outline" onClick={() => toast({ title: "Export en cours", description: "Vous recevrez un email." })}>
                  Exporter
                </Button>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                <div>
                  <p className="text-sm font-medium text-destructive">Supprimer le compte</p>
                  <p className="text-sm text-muted-foreground">Cette action est définitive et irréversible</p>
                </div>
                <Button variant="destructive">
                  <Trash2 className="h-4 w-4" />
                  Supprimer
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
