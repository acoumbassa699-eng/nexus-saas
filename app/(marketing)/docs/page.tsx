import type { Metadata } from "next";
import Link from "next/link";
import { Book, Code, Shield, Rocket, Zap, Database, Terminal, Folder, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Documentation",
  description:
    "Documentation complète de Nexus : guides de démarrage, référence API, sécurité, intégrations et plus.",
};

const sections = [
  {
    icon: Rocket,
    title: "Démarrage rapide",
    description: "Créez votre compte et lancez votre premier projet en moins de 5 minutes.",
    items: ["Installation", "Premier projet", "Inviter votre équipe", "Configuration"],
  },
  {
    icon: Code,
    title: "Référence API",
    description: "API REST complète pour intégrer Nexus à vos systèmes.",
    items: ["Authentification", "Endpoints", "Webhooks", "Rate limiting", "Exemples"],
  },
  {
    icon: Shield,
    title: "Sécurité",
    description: "Comment nous protégeons vos données et bonnes pratiques.",
    items: ["Chiffrement", "2FA", "OAuth", "RGPD", "OWASP"],
  },
  {
    icon: Zap,
    title: "Automatisations",
    description: "Créez des workflows et des intégrations sur mesure.",
    items: ["Triggers", "Actions", "Templates", "Webhooks"],
  },
  {
    icon: Database,
    title: "Modèles de données",
    description: "Structure de la base de données et schémas.",
    items: ["User", "Account", "Team", "Subscription", "Invoice"],
  },
  {
    icon: Terminal,
    title: "CLI & SDK",
    description: "Outils en ligne de commande et SDK officiels.",
    items: ["npm install", "CLI commands", "SDK JavaScript", "SDK Python"],
  },
];

const quickStart = `# 1. Installer le SDK
npm install @nexus/sdk

# 2. Initialiser le client
import { Nexus } from '@nexus/sdk';

const nexus = new Nexus({
  apiKey: process.env.NEXUS_API_KEY,
});

# 3. Créer un projet
const project = await nexus.projects.create({
  name: 'Mon premier projet',
  teamId: 'team_123',
});`;

export default function DocsPage() {
  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 h-[400px] -z-10">
        <div className="absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
      </div>

      <section className="container-custom py-20 text-center">
        <Badge variant="outline" className="mb-4">Documentation</Badge>
        <h1 className="text-balance text-5xl font-bold tracking-tight sm:text-6xl">
          Tout ce qu'il faut pour
          <span className="gradient-text"> démarrer</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          Guides, références API, tutoriels et bonnes pratiques. Tout est là
          pour vous aider à tirer le meilleur de Nexus.
        </p>
      </section>

      {/* Quick start */}
      <section className="container-custom pb-12" id="quickstart">
        <Card className="overflow-hidden">
          <div className="flex items-center gap-2 border-b border-border bg-muted/30 px-4 py-3">
            <Terminal className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Démarrage rapide</span>
          </div>
          <pre className="overflow-x-auto p-6 text-sm leading-relaxed">
            <code className="font-mono text-muted-foreground">
              <span className="text-success"># 1. Installer le SDK</span>
              {"\n"}npm install @nexus/sdk
              {"\n\n"}
              <span className="text-success"># 2. Initialiser le client</span>
              {"\n"}
              <span className="text-primary">import</span>
              {" { Nexus } "}
              <span className="text-primary">from</span>
              <span className="text-warning">'@nexus/sdk'</span>;
              {"\n\n"}const nexus = <span className="text-primary">new</span>
              {" Nexus({\n  apiKey: process.env.NEXUS_API_KEY,\n});\n\n"}
              <span className="text-success"># 3. Créer un projet</span>
              {"\n"}const project = <span className="text-primary">await</span>
              {" nexus.projects.create({\n  name: "}
              <span className="text-warning">'Mon premier projet'</span>
              {",\n  teamId: "}
              <span className="text-warning">'team_123'</span>
              {",\n});"}
            </code>
          </pre>
        </Card>
      </section>

      {/* Sections grid */}
      <section className="container-custom py-12">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sections.map((section) => (
            <Card key={section.title} hover className="group p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl gradient-brand shadow-lg shadow-primary/20">
                <section.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold">{section.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {section.description}
              </p>
              <ul className="mt-4 space-y-2">
                {section.items.map((item) => (
                  <li key={item}>
                    <a
                      href={`#${item.toLowerCase()}`}
                      className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      {/* API endpoints */}
      <section className="container-custom py-20" id="api">
        <h2 className="mb-8 text-3xl font-bold">Référence API</h2>
        <div className="space-y-4">
          {[
            { method: "GET", path: "/api/v1/projects", desc: "Lister tous les projets" },
            { method: "POST", path: "/api/v1/projects", desc: "Créer un nouveau projet" },
            { method: "GET", path: "/api/v1/projects/:id", desc: "Récupérer un projet" },
            { method: "PATCH", path: "/api/v1/projects/:id", desc: "Mettre à jour un projet" },
            { method: "DELETE", path: "/api/v1/projects/:id", desc: "Supprimer un projet" },
            { method: "GET", path: "/api/v1/teams", desc: "Lister les équipes" },
            { method: "POST", path: "/api/v1/billing/subscribe", desc: "Souscrire à un abonnement" },
          ].map((endpoint, i) => (
            <Card key={i} hover className="flex items-center gap-4 p-4">
              <Badge
                variant={
                  endpoint.method === "GET" ? "success" :
                  endpoint.method === "POST" ? "default" :
                  endpoint.method === "PATCH" ? "warning" :
                  "destructive"
                }
                className="font-mono"
              >
                {endpoint.method}
              </Badge>
              <code className="font-mono text-sm text-foreground">{endpoint.path}</code>
              <span className="ml-auto text-sm text-muted-foreground hidden sm:inline">
                {endpoint.desc}
              </span>
            </Card>
          ))}
        </div>
      </section>

      {/* Security */}
      <section className="container-custom py-20 border-t border-border" id="security">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <Badge variant="outline" className="mb-4">Sécurité</Badge>
            <h2 className="text-3xl font-bold">Sécurité par conception</h2>
            <p className="mt-4 text-muted-foreground">
              La sécurité est au cœur de Nexus. Chaque couche de notre
              infrastructure est conçue pour protéger vos données.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Chiffrement AES-256 au repos, TLS 1.3 en transit",
                "Authentification 2FA et OAuth (Google, GitHub)",
                "Validation stricte côté serveur (Zod)",
                "Protection OWASP : CSRF, XSS, SQL injection",
                "Conformité RGPD et audits réguliers",
                "Sauvegardes automatiques chiffrées",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Shield className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                  <span className="text-sm text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Book className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Statut du système</h3>
            </div>
            <div className="space-y-3" id="status">
              {[
                { service: "API", status: "Opérationnel", uptime: "99.99%" },
                { service: "Tableau de bord", status: "Opérationnel", uptime: "99.98%" },
                { service: "Paiements", status: "Opérationnel", uptime: "99.97%" },
                { service: "Notifications", status: "Opérationnel", uptime: "99.95%" },
              ].map((s) => (
                <div key={s.service} className="flex items-center justify-between rounded-lg border border-border bg-card/50 p-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-success animate-pulse-glow" />
                    <span className="text-sm">{s.service}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-success">{s.status}</p>
                    <p className="text-xs text-muted-foreground">{s.uptime}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      <section className="container-custom py-12 border-t border-border" id="community">
        <Card className="flex flex-col items-center gap-4 p-8 text-center">
          <Folder className="h-10 w-10 text-primary" />
          <h2 className="text-2xl font-bold">Rejoignez la communauté</h2>
          <p className="max-w-md text-muted-foreground">
            Des milliers de développeurs échangent sur notre Discord et GitHub.
            Partagez vos idées et obtenez de l'aide.
          </p>
          <div className="flex gap-3">
            <a href={siteConfig.links.discord} className="text-sm text-primary hover:underline">Discord →</a>
            <a href={siteConfig.links.github} className="text-sm text-primary hover:underline">GitHub →</a>
          </div>
        </Card>
      </section>
    </div>
  );
}
