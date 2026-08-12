export const siteConfig = {
  name: "Nexus",
  tagline: "La plateforme SaaS nouvelle génération",
  description:
    "Nexus est la plateforme tout-en-un qui révolutionne la gestion de vos projets, équipes et abonnements. Conçue pour les équipes ambitieuses qui veulent aller plus vite.",
  url: "https://nexus-saas.com",
  ogImage: "/api/og",
  links: {
    twitter: "https://twitter.com/nexus_saas",
    github: "https://github.com/nexus-saas",
    linkedin: "https://linkedin.com/company/nexus-saas",
    discord: "https://discord.gg/nexus",
  },
  contact: {
    email: "contact@nexus-saas.com",
    phone: "+33 1 23 45 67 89",
    address: "12 rue de l'Innovation, 75001 Paris, France",
  },
  author: "Nexus Inc.",
  keywords: [
    "SaaS",
    "gestion de projets",
    "collaboration",
    "équipe",
    "productivité",
    "abonnement",
    "Stripe",
    "Next.js",
    "dashboard",
  ],
};

export const navigation = {
  main: [
    { title: "Accueil", href: "/" },
    { title: "Fonctionnalités", href: "/features" },
    { title: "Tarification", href: "/pricing" },
    { title: "Documentation", href: "/docs" },
    { title: "À propos", href: "/about" },
  ],
  footer: [
    {
      title: "Produit",
      links: [
        { title: "Fonctionnalités", href: "/features" },
        { title: "Tarification", href: "/pricing" },
        { title: "Documentation", href: "/docs" },
        { title: "Changelog", href: "/docs#changelog" },
      ],
    },
    {
      title: "Entreprise",
      links: [
        { title: "À propos", href: "/about" },
        { title: "Contact", href: "/contact" },
        { title: "Blog", href: "/blog" },
        { title: "Carrières", href: "/about#careers" },
      ],
    },
    {
      title: "Légal",
      links: [
        { title: "Confidentialité", href: "/privacy" },
        { title: "Conditions générales", href: "/terms" },
        { title: "Sécurité", href: "/docs#security" },
        { title: "RGPD", href: "/privacy#rgpd" },
      ],
    },
    {
      title: "Ressources",
      links: [
        { title: "Documentation", href: "/docs" },
        { title: "API Reference", href: "/docs#api" },
        { title: "Statut", href: "/docs#status" },
        { title: "Communauté", href: "/docs#community" },
      ],
    },
  ],
};

export type SiteConfig = typeof siteConfig;
