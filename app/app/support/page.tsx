import Link from "next/link";
import {
  LifeBuoy,
  Mail,
  MessageSquare,
  BookOpen,
  Video,
  Users,
  ArrowRight,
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
import { PageHeader } from "@/components/dashboard/page-header";

const supportChannels = [
  { icon: MessageSquare, title: "Chat en direct", description: "Réponse en moins de 2 min", badge: "En ligne", color: "from-violet-500 to-purple-500" },
  { icon: Mail, title: "Email", description: "Réponse sous 24h", badge: "support@nexus.io", color: "from-blue-500 to-cyan-500" },
  { icon: BookOpen, title: "Documentation", description: "Guides et tutoriels", badge: "200+ articles", color: "from-pink-500 to-rose-500" },
  { icon: Video, title: "Vidéos", description: "Tutoriels vidéo", badge: "50+ vidéos", color: "from-amber-500 to-orange-500" },
];

const faqs = [
  { q: "Comment changer de plan ?", a: "Rendez-vous dans Facturation > Changer de plan. Le changement est immédiat et proratisé." },
  { q: "Comment inviter un membre ?", a: "Allez dans Équipe > Inviter, puis saisissez l'email et le rôle." },
  { q: "Mes données sont-elles sécurisées ?", a: "Oui, nous utilisons un chiffrement AES-256 et sommes conformes RGPD." },
  { q: "Comment annuler mon abonnement ?", a: "Dans Facturation, cliquez sur Annuler. L'accès reste actif jusqu'à la fin de la période." },
];

export default function SupportPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Support"
        description="Nous sommes là pour vous aider. Choisissez le canal qui vous convient."
      />

      {/* Hero */}
      <Card className="relative overflow-hidden">
        <div className="absolute -right-8 -top-8 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />
        <CardContent className="relative flex flex-col items-center gap-4 py-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl gradient-brand shadow-lg shadow-primary/30">
            <LifeBuoy className="h-7 w-7 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Besoin d'aide ?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Notre équipe support est disponible 24/7 pour vous accompagner.
            </p>
          </div>
          <div className="flex gap-2">
            <Badge variant="success" className="gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Tous les agents en ligne
            </Badge>
            <Badge variant="glass">Temps de réponse moyen : 2 min</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Channels */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {supportChannels.map((channel) => (
          <Card key={channel.title} hover className="cursor-pointer">
            <CardContent className="flex flex-col items-start gap-3 p-5">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${channel.color} shadow-lg`}>
                <channel.icon className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold">{channel.title}</p>
                <p className="text-xs text-muted-foreground">{channel.description}</p>
              </div>
              <Badge variant="glass" className="text-xs">{channel.badge}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* FAQ */}
      <Card>
        <CardHeader>
          <CardTitle>Questions fréquentes</CardTitle>
          <CardDescription>Les réponses aux questions les plus posées</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {faqs.map((faq) => (
            <div key={faq.q} className="rounded-lg border border-border p-4">
              <p className="text-sm font-medium">{faq.q}</p>
              <p className="mt-1 text-sm text-muted-foreground">{faq.a}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* CTA */}
      <Card className="flex flex-col items-center justify-between gap-4 p-6 sm:flex-row">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
            <Users className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="font-semibold">Rejoignez notre communauté</p>
            <p className="text-sm text-muted-foreground">Échangez avec d'autres utilisateurs Nexus</p>
          </div>
        </div>
        <Button variant="gradient" asChild>
          <Link href="/docs">
            Rejoindre
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </Card>
    </div>
  );
}
