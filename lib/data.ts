import type { Plan } from "@/types";

export const plans: Plan[] = [
  {
    id: "free",
    name: "Gratuit",
    description: "Parfait pour démarrer et explorer la plateforme.",
    monthlyPrice: 0,
    annualPrice: 0,
    features: [
      "3 projets maximum",
      "2 membres par équipe",
      "1 Go de stockage",
      "Tableau de bord de base",
      "5 automatisations maximum",
      "100 exécutions d'automatisation / mois",
      "Support communautaire",
      "API limitée (1 000 appels/mois)",
    ],
    limits: {
      projects: 3,
      teamMembers: 2,
      storage: "1 Go",
      apiCalls: "1 000/mois",
    },
  },
  {
    id: "pro",
    name: "Pro",
    description: "Pour les freelances et petites équipes en croissance.",
    monthlyPrice: 19,
    annualPrice: 190,
    features: [
      "Projets illimités",
      "10 membres par équipe",
      "50 Go de stockage",
      "Analyses avancées",
      "Intégrations premium",
      "50 automatisations",
      "5 000 exécutions / mois",
      "Générateur de workflow par IA",
      "Support prioritaire",
      "API complète (50 000 appels/mois)",
      "Export de données",
    ],
    limits: {
      projects: Infinity,
      teamMembers: 10,
      storage: "50 Go",
      apiCalls: "50 000/mois",
    },
    popular: true,
  },
  {
    id: "business",
    name: "Business",
    description: "Pour les équipes établies qui ont besoin de plus.",
    monthlyPrice: 49,
    annualPrice: 490,
    features: [
      "Tout du plan Pro, plus :",
      "Membres illimités",
      "200 Go de stockage",
      "Automatisations illimitées",
      "Exécutions illimitées",
      "Permissions avancées (RBAC)",
      "Audit logs complets",
      "SSO (SAML, Google Workspace)",
      "SLA 99,9 % garanti",
      "Gestionnaire de compte dédié",
      "API illimitée",
    ],
    limits: {
      projects: Infinity,
      teamMembers: Infinity,
      storage: "200 Go",
      apiCalls: "Illimité",
    },
  },
  {
    id: "enterprise",
    name: "Entreprise",
    description: "Pour les grandes organisations avec besoins spécifiques.",
    monthlyPrice: 99,
    annualPrice: 990,
    features: [
      "Tout du plan Business, plus :",
      "Stockage illimité",
      "Déploiement dédié / on-premise",
      "Conformité personnalisée (HIPAA, SOC2)",
      "Contrats et facturation sur mesure",
      "Formation sur site",
      "Support 24/7 dédié",
      "SLA 99,99 % garanti",
      "Intégration personnalisée",
    ],
    limits: {
      projects: Infinity,
      teamMembers: Infinity,
      storage: "Illimité",
      apiCalls: "Illimité",
    },
    highlight: true,
  },
];

export function getPlan(id: string): Plan | undefined {
  return plans.find((p) => p.id === id);
}

export const faqData = [
  {
    question: "Puis-je essayer Nexus gratuitement ?",
    answer:
      "Oui ! Le plan Gratuit est disponible sans carte bancaire. Vous pouvez aussi bénéficier d'un essai de 14 jours sur le plan Pro sans engagement.",
  },
  {
    question: "Puis-je changer de plan à tout moment ?",
    answer:
      "Absolument. Vous pouvez upgrader ou downgrader votre abonnement à tout moment depuis votre espace facturation. Le calcul se fait au prorata.",
  },
  {
    question: "Quels moyens de paiement acceptez-vous ?",
    answer:
      "Nous acceptons les cartes Visa, Mastercard, American Express ainsi que les paiements via Stripe. Pour le plan Entreprise, le virement et la facture annuelle sont possibles.",
  },
  {
    question: "Mes données sont-elles sécurisées ?",
    answer:
      "La sécurité est notre priorité. Chiffrement au repos et en transit (AES-256, TLS 1.3), sauvegardes automatiques, conformité RGPD, et audits de sécurité réguliers.",
  },
  {
    question: "Proposez-vous des remboursements ?",
    answer:
      "Oui, nous offrons une garantie satisfait ou remboursé de 30 jours. Si Nexus ne vous convient pas, contactez-nous pour un remboursement intégral.",
  },
  {
    question: "Puis-je annuler mon abonnement ?",
    answer:
      "Vous pouvez annuler à tout moment depuis votre espace. L'abonnement reste actif jusqu'à la fin de la période payée, sans frais cachés.",
  },
  {
    question: "Avez-vous une offre pour les associations ?",
    answer:
      "Oui, nous proposons une réduction de 50 % pour les associations à but non lucratif. Contactez notre équipe pour en bénéficier.",
  },
  {
    question: "Comment fonctionne le support ?",
    answer:
      "Le plan Gratuit bénéficie du support communautaire. Les plans Pro et supérieurs bénéficient d'un support prioritaire. Le plan Entreprise inclut un support 24/7 dédié.",
  },
];

export const testimonials = [
  {
    name: "Sophie Martin",
    role: "CTO chez DataFlow",
    avatar: "https://i.pravatar.cc/150?img=1",
    quote:
      "Nexus a transformé notre façon de travailler. Notre productivité a augmenté de 40 % en quelques mois. L'interface est magnifique et intuitive.",
    rating: 5,
  },
  {
    name: "Lucas Bernard",
    role: "Fondateur chez StartupX",
    avatar: "https://i.pravatar.cc/150?img=3",
    quote:
      "La meilleure plateforme SaaS que j'ai utilisée. Le tableau de bord est exceptionnel, les analyses sont puissantes et l'équipe support est incroyable.",
    rating: 5,
  },
  {
    name: "Emma Dubois",
    role: "Product Manager chez TechCorp",
    avatar: "https://i.pravatar.cc/150?img=5",
    quote:
      "Nous avons migré 200 employés sur Nexus sans accroc. La gestion des équipes et des permissions est parfaite pour notre organisation.",
    rating: 5,
  },
  {
    name: "Thomas Laurent",
    role: "Lead Dev chez CloudSoft",
    avatar: "https://i.pravatar.cc/150?img=7",
    quote:
      "L'API est bien conçue, la documentation est excellente. L'intégration Stripe est transparente. Un vrai produit professionnel.",
    rating: 5,
  },
  {
    name: "Camille Roux",
    role: "Designer chez PixelArt",
    avatar: "https://i.pravatar.cc/150?img=9",
    quote:
      "Le design dark premium est juste magnifique. C'est rare de voir une plateforme SaaS avec autant de soin apporté à l'UX.",
    rating: 5,
  },
  {
    name: "Maxime Petit",
    role: "CEO chez GrowthCo",
    avatar: "https://i.pravatar.cc/150?img=11",
    quote:
      "Le ROI a été immédiat. La facturation automatique et la gestion des abonnements nous ont fait gagner des heures chaque semaine.",
    rating: 5,
  },
];

export const stats = [
  { label: "Utilisateurs actifs", value: "150K+", icon: "users" },
  { label: "Projets créés", value: "2.4M", icon: "folder" },
  { label: "Pays", value: "85+", icon: "globe" },
  { label: "Disponibilité", value: "99.99%", icon: "activity" },
];

export const features = [
  {
    icon: "LayoutDashboard",
    title: "Tableau de bord intelligent",
    description:
      "Visualisez toutes vos métriques importantes en temps réel avec des graphiques interactifs et des indicateurs personnalisables.",
  },
  {
    icon: "Users",
    title: "Gestion d'équipe avancée",
    description:
      "Invitez des membres, attribuez des rôles et gérez les permissions finement. Le RBAC complet pour sécuriser votre organisation.",
  },
  {
    icon: "CreditCard",
    title: "Paiements Stripe intégrés",
    description:
      "Système de facturation complet avec abonnements mensuels et annuels, gestion des plans, et téléchargement de factures.",
  },
  {
    icon: "ShieldCheck",
    title: "Sécurité de niveau entreprise",
    description:
      "Chiffrement AES-256, authentification à deux facteurs, conformité RGPD, et bonnes pratiques OWASP appliquées partout.",
  },
  {
    icon: "BarChart3",
    title: "Analyses en temps réel",
    description:
      "Suivez l'utilisation, les performances et les tendances avec des rapports détaillés et des exports personnalisés.",
  },
  {
    icon: "Bell",
    title: "Notifications intelligentes",
    description:
      "Restez informé avec des notifications push, email et in-app personnalisables selon vos préférences.",
  },
  {
    icon: "Zap",
    title: "Automatisations puissantes",
    description:
      "Créez des workflows automatisés avec des déclencheurs et actions personnalisés pour gagner du temps.",
  },
  {
    icon: "Plug",
    title: "Intégrations natives",
    description:
      "Connectez vos outils préférés : Slack, GitHub, Google Workspace, et plus. Une API complète pour vos intégrations custom.",
  },
];

export const marketingStats = [
  { value: "150K+", label: "Utilisateurs satisfaits" },
  { value: "2.4M", label: "Projets créés" },
  { value: "85+", label: "Pays desservis" },
  { value: "99.99%", label: "Disponibilité garantie" },
];
