import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { features } from "@/lib/data";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  ShieldCheck,
  BarChart3,
  Bell,
  Zap,
  Plug,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Fonctionnalités",
  description:
    "Découvrez toutes les fonctionnalités de Nexus : tableau de bord, gestion d'équipe, paiements Stripe, sécurité, analyses et plus.",
};

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  Users,
  CreditCard,
  ShieldCheck,
  BarChart3,
  Bell,
  Zap,
  Plug,
};

const detailedFeatures = [
  {
    title: "Tableau de bord intelligent",
    description:
      "Un tableau de bord centralisé avec des widgets personnalisables. Visualisez vos KPIs, graphiques interactifs et activité récente en un coup d'œil.",
    points: [
      "Widgets personnalisables par glisser-déposer",
      "Graphiques en temps réel (Recharts)",
      "Indicateurs clés personnalisables",
      "Actions rapides intégrées",
    ],
  },
  {
    title: "Gestion d'équipe avancée",
    description:
      "Créez des équipes, invitez des membres et gérez les permissions avec un contrôle d'accès basé sur les rôles (RBAC) complet.",
    points: [
      "Rôles : Propriétaire, Admin, Membre, Lecteur",
      "Invitations par email avec lien sécurisé",
      "Permissions granulaires par ressource",
      "Journal d'audit des actions",
    ],
  },
  {
    title: "Paiements et facturation Stripe",
    description:
      "Architecture de paiement SaaS complète : abonnements mensuels et annuels, changement de plan, annulation, factures téléchargeables.",
    points: [
      "4 plans : Gratuit, Pro, Business, Entreprise",
      "Abonnements mensuels et annuels",
      "Gestion des moyens de paiement",
      "Factures PDF téléchargeables",
    ],
  },
  {
    title: "Sécurité de niveau entreprise",
    description:
      "Sécurité intégrée à chaque couche : chiffrement, 2FA, validation côté serveur, conformité OWASP et RGPD.",
    points: [
      "Chiffrement AES-256 au repos, TLS 1.3 en transit",
      "Authentification à deux facteurs (2FA)",
      "OAuth Google & GitHub",
      "Conformité RGPD et bonnes pratiques OWASP",
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 h-[400px] -z-10">
        <div className="absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
      </div>

      <section className="container-custom py-20 text-center">
        <Badge variant="outline" className="mb-4">
          Fonctionnalités
        </Badge>
        <h1 className="text-balance text-5xl font-bold tracking-tight sm:text-6xl">
          Une plateforme complète,
          <br />
          <span className="gradient-text">pensée dans le détail</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          Chaque fonctionnalité est conçue pour vous offrir une expérience
          premium et une productivité maximale.
        </p>
      </section>

      <section className="container-custom pb-12">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = iconMap[feature.icon] ?? Sparkles;
            return (
              <Card key={feature.title} hover className="group p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl gradient-brand shadow-lg shadow-primary/20 transition-transform group-hover:scale-110">
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="container-custom py-20">
        <div className="space-y-24">
          {detailedFeatures.map((feature, idx) => (
            <div
              key={feature.title}
              className={`grid items-center gap-12 lg:grid-cols-2 ${
                idx % 2 === 1 ? "lg:[&>div:first-child]:order-2" : ""
              }`}
            >
              <div>
                <Badge variant="outline" className="mb-4">
                  {`0${idx + 1}`}
                </Badge>
                <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
                  {feature.title}
                </h2>
                <p className="mt-4 text-lg text-muted-foreground">
                  {feature.description}
                </p>
                <ul className="mt-6 space-y-3">
                  {feature.points.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success/20">
                        <Check className="h-3 w-3 text-success" />
                      </span>
                      <span className="text-muted-foreground">{point}</span>
                    </li>
                  ))}
                </ul>
                <Button variant="gradient" className="mt-8" asChild>
                  <Link href="/signup">
                    Essayer maintenant
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="relative">
                <div className="absolute -inset-4 -z-10 rounded-2xl bg-gradient-to-br from-primary/20 to-blue-500/10 blur-2xl" />
                <Card className="aspect-video overflow-hidden p-6">
                  <div className="grid h-full grid-cols-2 gap-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-border bg-card/50 p-3"
                      >
                        <div className="h-2 w-16 rounded bg-muted" />
                        <div className="mt-2 h-6 w-20 rounded bg-muted/70" />
                        <div className="mt-3 h-12 rounded gradient-brand opacity-40" />
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-custom py-20">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 text-center sm:p-16">
          <div className="absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
          <h2 className="relative text-balance text-4xl font-bold tracking-tight">
            Prêt à découvrir toute la puissance de Nexus ?
          </h2>
          <div className="relative mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button variant="gradient" size="xl" asChild>
              <Link href="/signup">
                Commencer gratuitement
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            <Button variant="glass" size="xl" asChild>
              <Link href="/pricing">Voir les tarifs</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
