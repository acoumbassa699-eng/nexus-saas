"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Star, ArrowRight, Sparkles, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ConnectorLogo, CategoryBadge, categoryLabels } from "@/components/dashboard/connector-logo";
import { cn } from "@/lib/utils";
import type { ConnectorCategory, MarketplaceApp } from "@/types/integrations";

export default function MarketplacePage() {
  const [apps, setApps] = React.useState<MarketplaceApp[]>([]);
  const [featured, setFeatured] = React.useState<MarketplaceApp[]>([]);
  const [categories, setCategories] = React.useState<ConnectorCategory[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState<ConnectorCategory | null>(null);

  React.useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/marketplace", { cache: "no-store" });
        const json = await res.json();
        if (json.success) {
          setApps(json.data.apps);
          setFeatured(json.data.featured);
          setCategories(json.data.categories);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = apps.filter((a) => {
    const matchesCat = !activeCategory || a.category === activeCategory;
    const matchesQuery =
      !query ||
      a.name.toLowerCase().includes(query.toLowerCase()) ||
      a.description?.toLowerCase().includes(query.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-primary/5 to-transparent py-16">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.15),transparent_50%)]" />
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-2xl text-center"
          >
            <Badge variant="gradient" className="mb-4">
              <Sparkles className="h-3 w-3" /> Marketplace d'intégrations
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Connectez tous vos outils
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              Plus de 25 services prêts à être connectés. Automatisez votre travail et centralisez vos flux depuis une seule interface.
            </p>
            <div className="relative mx-auto mt-8 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Rechercher une application..."
                className="h-11 pl-9"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
          <h2 className="mb-6 flex items-center gap-2 text-2xl font-bold">
            <Star className="h-5 w-5 text-warning" /> À la une
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((app, i) => (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -3 }}
                className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card/40 p-5"
              >
                <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-primary/10 blur-2xl" />
                <div className="relative flex items-start gap-4">
                  <ConnectorLogo emoji={app.logoEmoji} color={app.color} name={app.name} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{app.name}</h3>
                      <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                    </div>
                    <CategoryBadge category={app.category} className="mt-1" />
                  </div>
                </div>
                <p className="relative mt-4 line-clamp-2 text-sm text-muted-foreground">{app.description}</p>
                <Button asChild variant="gradient" className="mt-4 w-full">
                  <Link href="/app/integrations">
                    Connecter <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* All apps */}
      <section className="mx-auto max-w-7xl px-4 pb-16 lg:px-8">
        {/* Category filter */}
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveCategory(null)}
            className={cn(
              "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
              !activeCategory ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            Toutes
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                activeCategory === cat ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {categoryLabels[cat]}
            </button>
          ))}
        </div>

        <h2 className="mb-6 text-2xl font-bold">Toutes les applications</h2>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-44 w-full" />)}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((app, i) => (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02 }}
                whileHover={{ y: -2 }}
                className="group flex flex-col rounded-xl border border-border/60 bg-card/40 p-4 transition-colors hover:border-primary/40"
              >
                <div className="flex items-start gap-3">
                  <ConnectorLogo emoji={app.logoEmoji} color={app.color} name={app.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{app.name}</p>
                    <CategoryBadge category={app.category} className="mt-1" />
                  </div>
                </div>
                <p className="mt-3 line-clamp-2 flex-1 text-xs text-muted-foreground">{app.description}</p>
                <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                  {app.actions.length > 0 && (
                    <span className="flex items-center gap-1"><Check className="h-3 w-3 text-success" />{app.actions.length} actions</span>
                  )}
                  {app.events.length > 0 && (
                    <span className="flex items-center gap-1"><Sparkles className="h-3 w-3 text-primary" />{app.events.length} déclencheurs</span>
                  )}
                </div>
                <Button asChild size="sm" variant="outline" className="mt-3 w-full">
                  <Link href="/app/integrations">
                    Connecter
                  </Link>
                </Button>
              </motion.div>
            ))}
          </div>
        )}

        {/* Partner CTA */}
        <div className="mt-12 overflow-hidden rounded-2xl border border-border bg-gradient-to-r from-primary/10 to-transparent p-8">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-xl font-bold">Vous êtes un éditeur de service ?</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Soumettez votre intégration et atteignez des milliers d'utilisateurs Nexus.
              </p>
            </div>
            <Button variant="gradient" asChild>
              <Link href="/contact">Devenir partenaire <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
