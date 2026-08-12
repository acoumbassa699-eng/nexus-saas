import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Target, Heart, Lightbulb, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Nexus est né de la conviction que les outils devraient accélérer les équipes, pas les freiner. Découvrez notre mission et notre équipe.",
};

const values = [
  {
    icon: Target,
    title: "Mission",
    description:
      "Donner à chaque équipe les outils pour construire plus vite, décider mieux et grandir sans limites.",
  },
  {
    icon: Heart,
    title: "Clients d'abord",
    description:
      "Chaque décision commence par la question : « est-ce utile à nos utilisateurs ? ». Le reste n'a pas d'importance.",
  },
  {
    icon: Lightbulb,
    title: "Innovation",
    description:
      "Nous repoussons les limites du possible. La moyenne n'est pas une option, l'excellence est notre standard.",
  },
  {
    icon: Users,
    title: "Transparence",
    description:
      "Communication ouverte, décisions documentées, feedback bienvenu. La confiance se construit dans la clarté.",
  },
];

const team = [
  { name: "Julien Moreau", role: "CEO & Co-fondateur", avatar: "https://i.pravatar.cc/300?img=15" },
  { name: "Nadia Chen", role: "CTO & Co-fondatrice", avatar: "https://i.pravatar.cc/300?img=16" },
  { name: "Karim Benali", role: "VP Engineering", avatar: "https://i.pravatar.cc/300?img=17" },
  { name: "Léa Rousseau", role: "Head of Design", avatar: "https://i.pravatar.cc/300?img=18" },
  { name: "Hugo Fontaine", role: "Head of Product", avatar: "https://i.pravatar.cc/300?img=19" },
  { name: "Yasmine Hadid", role: "Head of Customer Success", avatar: "https://i.pravatar.cc/300?img=20" },
];

const timeline = [
  { year: "2023", title: "L'idée", description: "Julien et Nadia constatent que les outils SaaS sont fragmentés. Ils envisionnent une plateforme unifiée." },
  { year: "2024", title: "Lancement", description: "Sortie de la première version avec 500 utilisateurs. La communauté grandit rapidement." },
  { year: "2025", title: "Croissance", description: "Levée de 12M€ en Série A. 50 000 utilisateurs. Ouverture des bureaux à Paris et Berlin." },
  { year: "2026", title: "Aujourd'hui", description: "150 000+ utilisateurs dans 85 pays. Notre mission ne fait que commencer." },
];

export default function AboutPage() {
  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 h-[500px] -z-10">
        <div className="absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
      </div>

      <section className="container-custom py-20 text-center">
        <Badge variant="outline" className="mb-4">À propos</Badge>
        <h1 className="text-balance text-5xl font-bold tracking-tight sm:text-6xl">
          Nous construisons l'avenir du
          <br />
          <span className="gradient-text">travail en équipe</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          Nexus est né d'une conviction simple : les outils devraient accélérer
          les équipes, pas les freiner. Nous construisons la plateforme que
          nous aurions voulu utiliser.
        </p>
      </section>

      {/* Stats */}
      <section className="container-custom pb-12">
        <div className="grid grid-cols-2 gap-8 rounded-2xl border border-border bg-card/50 p-8 lg:grid-cols-4">
          {[
            { value: "150K+", label: "Utilisateurs" },
            { value: "85+", label: "Pays" },
            { value: "42", label: "Talents" },
            { value: "12M€", label: "Levés" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="gradient-text text-3xl font-bold lg:text-4xl">{stat.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="container-custom py-20">
        <div className="mb-12 text-center">
          <h2 className="text-balance text-3xl font-bold sm:text-4xl">Nos valeurs</h2>
          <p className="mt-2 text-muted-foreground">Ce qui guide chacune de nos décisions.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <Card key={value.title} hover className="p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl gradient-brand shadow-lg shadow-primary/20">
                <value.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold">{value.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{value.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Timeline */}
      <section className="container-custom py-20">
        <div className="mb-12 text-center">
          <h2 className="text-balance text-3xl font-bold sm:text-4xl">Notre histoire</h2>
        </div>
        <div className="relative mx-auto max-w-3xl">
          <div className="absolute left-4 top-0 h-full w-px bg-border md:left-1/2 md:-translate-x-1/2" />
          <div className="space-y-12">
            {timeline.map((item, i) => (
              <div
                key={item.year}
                className={`relative flex gap-6 md:gap-0 ${
                  i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                }`}
              >
                <div className="absolute left-4 z-10 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full gradient-brand shadow-lg shadow-primary/30 md:left-1/2">
                  <span className="h-2 w-2 rounded-full bg-white" />
                </div>
                <Card className="ml-12 flex-1 p-6 md:ml-0 md:w-[calc(50%-2rem)]">
                  <Badge variant="outline" className="mb-2">{item.year}</Badge>
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
                </Card>
                <div className="hidden md:block md:w-[calc(50%-2rem)]" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section id="careers" className="container-custom py-20 border-t border-border">
        <div className="mb-12 text-center">
          <h2 className="text-balance text-3xl font-bold sm:text-4xl">L'équipe</h2>
          <p className="mt-2 text-muted-foreground">Des passionnés qui construisent Nexus au quotidien.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((person) => (
            <Card key={person.name} hover className="flex items-center gap-4 p-6">
              <img
                src={person.avatar}
                alt={person.name}
                className="h-16 w-16 rounded-full object-cover"
              />
              <div>
                <p className="font-semibold">{person.name}</p>
                <p className="text-sm text-muted-foreground">{person.role}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="container-custom py-20">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 text-center sm:p-16">
          <div className="absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
          <h2 className="relative text-balance text-4xl font-bold tracking-tight">
            Envie de rejoindre l'aventure ?
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            Nous recrutons les meilleurs talents pour bâtir l'avenir du travail.
          </p>
          <div className="relative mt-8 flex justify-center">
            <Button variant="gradient" size="xl" asChild>
              <Link href="/contact">
                Voir les postes ouverts
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
