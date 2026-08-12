"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Star,
  Sparkles,
  Play,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  ShieldCheck,
  BarChart3,
  Bell,
  Zap,
  Plug,
  type LucideIcon,
} from "lucide-react";
import { features, testimonials, marketingStats, faqData } from "@/lib/data";
import { formatRelativeTime } from "@/lib/utils";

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

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

function Section({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`container-custom py-20 lg:py-28 ${className ?? ""}`}>
      {children}
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 grid-bg mask-fade-b" />
        <div className="absolute left-1/2 top-0 -z-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute right-0 top-40 -z-0 h-[400px] w-[400px] rounded-full bg-blue-500/10 blur-[100px]" />

        <div className="container-custom relative z-10 py-20 lg:py-32">
          <motion.div
            initial="hidden"
            animate="show"
            variants={container}
            className="mx-auto max-w-4xl text-center"
          >
            <motion.div variants={item} className="mb-6 flex justify-center">
              <Badge variant="glass" className="gap-2 px-4 py-1.5 text-sm">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                Nouveau : Analytics en temps réel disponible
                <ChevronRight className="h-3.5 w-3.5" />
              </Badge>
            </motion.div>

            <motion.h1
              variants={item}
              className="text-balance text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
            >
              La plateforme SaaS qui
              <br />
              <span className="gradient-text animate-gradient-x">
                propulse votre croissance
              </span>
            </motion.h1>

            <motion.p
              variants={item}
              className="mx-auto mt-6 max-w-2xl text-balance text-lg text-muted-foreground sm:text-xl"
            >
              Gérez vos projets, équipes, paiements et analyses en un seul
              endroit. Conçue pour les équipes ambitieuses qui veulent aller
              plus vite, sans compromis.
            </motion.p>

            <motion.div
              variants={item}
              className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
            >
              <Button variant="gradient" size="xl" asChild>
                <Link href="/signup">
                  Commencer gratuitement
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button variant="glass" size="xl" asChild>
                <Link href="/features">
                  <Play className="h-4 w-4" />
                  Voir la démo
                </Link>
              </Button>
            </motion.div>

            <motion.p
              variants={item}
              className="mt-4 text-sm text-muted-foreground"
            >
              Sans carte bancaire · Plan gratuit pour toujours · Configuration en 2 minutes
            </motion.p>
          </motion.div>

          {/* Product preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="relative mx-auto mt-16 max-w-5xl"
          >
            <div className="absolute -inset-4 -z-10 rounded-2xl bg-gradient-to-b from-primary/20 to-transparent blur-2xl" />
            <Card className="overflow-hidden border-border/60 card-glow">
              <div className="flex items-center gap-2 border-b border-border bg-muted/30 px-4 py-3">
                <div className="flex gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-red-500/80" />
                  <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
                  <span className="h-3 w-3 rounded-full bg-green-500/80" />
                </div>
                <div className="ml-4 flex-1">
                  <div className="mx-auto h-6 w-64 rounded-md bg-muted/50" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-6">
                {[
                  { label: "Revenus", value: "12 540€", change: "+12.5%", icon: "📈" },
                  { label: "Utilisateurs", value: "3 254", change: "+8.2%", icon: "👥" },
                  { label: "Projets", value: "47", change: "+3", icon: "📁" },
                ].map((stat, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-border bg-card p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{stat.icon}</span>
                      <Badge variant="success" className="text-xs">
                        {stat.change}
                      </Badge>
                    </div>
                    <p className="mt-3 text-2xl font-bold">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                ))}
              </div>
              <div className="px-6 pb-6">
                <div className="flex h-40 items-end gap-2 rounded-lg border border-border bg-card p-4">
                  {[40, 55, 45, 70, 60, 85, 75, 95, 80, 100, 90, 70].map(
                    (h, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t gradient-brand opacity-80"
                        style={{ height: `${h}%` }}
                      />
                    )
                  )}
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Trusted by */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-20 text-center"
          >
            <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
              Ils nous font confiance
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 opacity-60">
              {["DataFlow", "StartupX", "TechCorp", "CloudSoft", "PixelArt", "GrowthCo"].map(
                (name) => (
                  <span key={name} className="text-lg font-semibold text-muted-foreground">
                    {name}
                  </span>
                )
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS */}
      <Section className="border-y border-border bg-card/30">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {marketingStats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <p className="gradient-text text-4xl font-bold lg:text-5xl">
                {stat.value}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* FEATURES */}
      <Section>
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <Badge variant="outline" className="mb-4">
            Fonctionnalités
          </Badge>
          <h2 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
            Tout ce dont vous avez besoin pour
            <span className="gradient-text"> réussir</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Une suite complète d'outils pensés pour les équipes modernes.
            Chaque fonctionnalité est conçue avec soin et performance.
          </p>
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {features.map((feature) => {
            const Icon = iconMap[feature.icon] ?? Sparkles;
            return (
              <motion.div key={feature.title} variants={item}>
                <Card hover className="group h-full p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl gradient-brand shadow-lg shadow-primary/20 transition-transform group-hover:scale-110">
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </Section>

      {/* BENEFITS / Split */}
      <Section className="border-y border-border bg-card/30">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Badge variant="outline" className="mb-4">
              Productivité
            </Badge>
            <h2 className="text-balance text-4xl font-bold tracking-tight">
              Travaillez plus intelligemment,
              <span className="gradient-text"> pas plus dur</span>
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Nexus centralise tous vos outils en une seule plateforme.
              Fini les changements de contexte, vos équipes se concentrent
              sur l'essentiel.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                "Interface unifiée pour tous vos workflows",
                "Automatisations qui vous font gagner des heures",
                "Collaboration en temps réel sur tous vos projets",
                "Analyses actionnables pour décider plus vite",
              ].map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success/20">
                    <Check className="h-3 w-3 text-success" />
                  </span>
                  <span className="text-muted-foreground">{point}</span>
                </li>
              ))}
            </ul>
            <Button variant="gradient" className="mt-8" asChild>
              <Link href="/features">
                Explorer les fonctionnalités
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="absolute -inset-4 -z-10 rounded-2xl bg-gradient-to-tr from-primary/20 to-blue-500/10 blur-2xl" />
            <Card className="overflow-hidden p-0">
              <div className="space-y-4 p-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Activité de l'équipe</span>
                  <Badge variant="success" className="gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" />
                    En direct
                  </Badge>
                </div>
                {[
                  { name: "Sophie", action: "a complété une tâche", time: "il y a 2 min", color: "from-violet-500 to-purple-500" },
                  { name: "Lucas", action: "a créé un projet", time: "il y a 15 min", color: "from-blue-500 to-cyan-500" },
                  { name: "Emma", action: "a laissé un commentaire", time: "il y a 32 min", color: "from-pink-500 to-rose-500" },
                  { name: "Thomas", action: "a rejoint l'équipe", time: "il y a 1 h", color: "from-amber-500 to-orange-500" },
                ].map((act, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-lg border border-border bg-card/50 p-3"
                  >
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${act.color} text-sm font-medium text-white`}
                    >
                      {act.name[0]}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">
                        <span className="font-medium">{act.name}</span>{" "}
                        <span className="text-muted-foreground">{act.action}</span>
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {act.time}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </div>
      </Section>

      {/* TESTIMONIALS */}
      <Section>
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <Badge variant="outline" className="mb-4">
            Témoignages
          </Badge>
          <h2 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
            Aimé par les
            <span className="gradient-text"> meilleures équipes</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Plus de 150 000 utilisateurs nous font confiance chaque jour.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card hover className="h-full p-6">
                <div className="mb-4 flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-warning text-warning" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-foreground/90">
                  « {t.quote} »
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-medium">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* FAQ */}
      <Section className="border-t border-border bg-card/30">
        <div className="mx-auto max-w-3xl">
          <div className="mb-12 text-center">
            <Badge variant="outline" className="mb-4">
              FAQ
            </Badge>
            <h2 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
              Questions
              <span className="gradient-text"> fréquentes</span>
            </h2>
          </div>
          <div className="space-y-3">
            {faqData.map((faq, i) => (
              <motion.details
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="group rounded-lg border border-border bg-card p-4 transition-colors open:border-primary/30"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {faq.question}
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-3 text-sm text-muted-foreground">
                  {faq.answer}
                </p>
              </motion.details>
            ))}
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section>
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 text-center sm:p-16">
          <div className="absolute inset-0 -z-10">
            <div className="absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
            <div className="absolute inset-0 dot-bg opacity-30" />
          </div>
          <h2 className="mx-auto max-w-2xl text-balance text-4xl font-bold tracking-tight sm:text-5xl">
            Prêt à transformer votre
            <span className="gradient-text"> façon de travailler ?</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            Rejoignez plus de 150 000 professionnels qui utilisent Nexus
            pour aller plus vite. Sans carte bancaire.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button variant="gradient" size="xl" asChild>
              <Link href="/signup">
                Commencer gratuitement
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            <Button variant="glass" size="xl" asChild>
              <Link href="/contact">Contacter l'équipe</Link>
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
