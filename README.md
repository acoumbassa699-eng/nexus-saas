# Nexus — Plateforme SaaS nouvelle génération

Une plateforme SaaS complète, professionnelle et prête pour la production, construite avec Next.js, TypeScript, Tailwind CSS et shadcn/ui. Design premium noir/élégant, expérience utilisateur exceptionnelle, architecture évolutive et sécurité by design.

> Interface en français. Architecture conçue par une équipe simulée : architecte SaaS senior, ingénieur full-stack, designer UX/UI premium, expert sécurité et infrastructure cloud.

---

## ✨ Fonctionnalités

### Site marketing public
- **Accueil** — Landing page premium (hero, produit, fonctionnalités, statistiques, témoignages, FAQ, footer)
- **Fonctionnalités** — Présentation détaillée des capacités
- **Tarification** — 4 plans (Gratuit, Pro, Business, Entreprise) avec bascule mensuel/annuel
- **Documentation** — Centre d'aide et guides
- **Contact** — Formulaire de contact fonctionnel
- **À propos** — Histoire et équipe
- **Confidentialité** — Politique de confidentialité (RGPD)
- **Conditions générales** — CGU/CGV

### Authentification
- Inscription / connexion par email & mot de passe
- OAuth Google & GitHub (boutons configurés)
- Récupération de mot de passe
- Vérification par email
- Gestion des sessions (cookies HttpOnly)
- Protection des routes privées (middleware)
- Profil utilisateur

### Application SaaS (`/app`)
- **Tableau de bord** — Statistiques, graphiques (recharts), activité récente, actions rapides
- **Projets** — Grille de projets avec progression, membres, statut
- **Équipe** — Gestion des membres, invitations, rôles (owner/admin/member/viewer)
- **Analytique** — Croissance, sources de trafic, appareils, KPIs
- **Paiements** — Méthodes de paiement, historique des transactions
- **Facturation** — Abonnement, changement de plan, factures téléchargeables
- **Notifications** — Centre de notifications avec filtres
- **Paramètres** — Compte, sécurité (2FA, sessions), notifications, préférences, zone de danger
- **Profil** — Profil public, badges, réalisations, activité
- **Support** — Canaux de support, FAQ, communauté
- Barre latérale professionnelle, topbar avec recherche, avatar, notifications

### Panneau administrateur (`/admin`)
- **Vue d'ensemble** — Statistiques globales, revenus, utilisateurs, logs
- **Utilisateurs** — Recherche, filtres (plan/statut), gestion (suspendre, vérifier, supprimer)
- **Abonnements** — MRR, churn, répartition par plan, factures
- **Statistiques** — Métriques avancées, répartition géographique
- **Logs système** — Audit trail avec recherche et filtres
- **Contenu** — Gestion de la documentation
- **Paramètres** — Configuration plateforme (général, auth, paiements, système)

### API backend
- Routes auth: `/api/auth/{signup,login,logout,forgot-password,reset-password,verify-email}`
- Routes app: `/api/user`, `/api/projects`, `/api/team`
- Routes billing: `/api/billing/{checkout,portal}`
- Webhook Stripe: `/api/webhooks/stripe`
- Routes admin: `/api/admin/users`
- Validation côté serveur, gestion d'erreurs, services séparés

---

## 🛠 Stack technique

| Catégorie | Technologie |
|-----------|-------------|
| Framework | Next.js 14 (App Router) |
| Langage | TypeScript (strict) |
| Styling | Tailwind CSS |
| Composants UI | shadcn/ui (Personnalisé) |
| Animations | Framer Motion |
| Graphiques | Recharts |
| Icônes | Lucide React |
| Base de données | Prisma (PostgreSQL) |
| Paiements | Stripe |
| Déploiement | Vercel |

> **Bibliothèques UI interdites** : Material UI, Bootstrap, Chakra UI, Ant Design. Tous les composants visuels sont construits avec shadcn/ui + Tailwind CSS + composants React personnalisés.

---

## 🎨 Système de design

Identité visuelle premium : noir, élégant, moderne, futuriste, minimaliste.

- **Système de couleurs** — Tokens HSL complets (background, foreground, primary, etc.) via CSS variables
- **Typographie** — Hiérarchie typographique cohérente (Inter)
- **Espacement** — Échelle 4px/8px via Tailwind
- **Composants** — Bibliothèque shadcn/ui complète (Button, Card, Input, Form, Modal, Dialog, Table, Dropdown, Tabs, Avatar, Badge, Sidebar, etc.)
- **Animations** — Transitions fluides, micro-interactions Framer Motion
- **Responsive** — Desktop, tablette, mobile

---

## 📁 Architecture du projet

```
nexus-saas/
├── app/
│   ├── (marketing)/         # Site public
│   ├── (auth)/              # Pages d'authentification
│   ├── app/                 # Application SaaS (protégée)
│   ├── admin/               # Panneau administrateur (protégé)
│   ├── api/                 # API routes
│   ├── layout.tsx           # Layout racine
│   ├── not-found.tsx        # Page 404
│   ├── robots.ts            # SEO
│   └── sitemap.ts           # SEO
├── components/
│   ├── ui/                  # Composants shadcn/ui
│   ├── marketing/           # Composants marketing
│   ├── dashboard/           # Composants dashboard
│   └── admin/               # Composants admin
├── config/                  # Configuration (sidebar, admin)
├── hooks/                   # Hooks React
├── lib/                     # Utilitaires, services, données mock
│   └── services/            # Logique métier (auth, billing, team)
├── prisma/                  # Schéma de base de données
├── types/                   # Définitions TypeScript
└── public/                  # Assets statiques
```

---

## 🚀 Démarrage

### Prérequis
- Node.js 18.17+
- npm

### Installation

```bash
# Cloner le dépôt
git clone <repo-url>
cd nexus-saas

# Installer les dépendances
npm install

# Copier les variables d'environnement
cp .env.example .env.local
# → Éditez .env.local avec vos valeurs

# Lancer le serveur de développement
npm run dev
```

L'application est accessible sur `http://localhost:3000`.

### Scripts

| Commande | Description |
|----------|-------------|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Serveur de production |
| `npm run lint` | Linting ESLint |
| `npx prisma generate` | Générer le client Prisma |
| `npx prisma migrate dev` | Créer une migration |
| `npx prisma studio` | Interface de base de données |

---

## 🔒 Sécurité

- **Validation côté serveur** sur toutes les routes API
- **Protection des routes** via middleware (sessions requises pour `/app` et `/admin`)
- **Cookies HttpOnly** pour les sessions
- **En-têtes de sécurité** : X-Frame-Options, X-Content-Type-Options, HSTS, Permissions-Policy
- **Politique de mot de passe** : 8+ caractères, majuscule, minuscule, chiffre
- **Prévention énumération d'email** (réponses constantes sur forgot-password)
- **Bonnes pratiques OWASP** appliquées
- Préparation 2FA et RBAC (Role-Based Access Control)

---

## 💳 Intégration Stripe

L'architecture de paiement est complète. Pour activer Stripe en production :

1. Renseignez `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` dans `.env.local`
2. Créez les produits/prix dans le dashboard Stripe
3. Implémentez la logique dans `app/api/billing/checkout/route.ts` (création de session)
4. Configurez le webhook `app/api/webhooks/stripe/route.ts`
5. Synchronisez l'état des abonnements via les événements Stripe

---

## 🌐 Déploiement (Vercel)

1. Poussez le dépôt sur GitHub
2. Importez le projet sur [Vercel](https://vercel.com)
3. Configurez les variables d'environnement (cf. `.env.example`)
4. Déployez

La configuration `vercel.json` inclut les en-têtes de sécurité et la région de déploiement.

---

## 📊 Performance & SEO

- **Server Components** Next.js utilisés partout où possible
- **Images optimisées** (AVIF/WebP) via `next/image`
- **Optimisation des imports** (lucide-react, framer-motion, recharts)
- **Métadonnées** complètes (Open Graph, Twitter Cards)
- **sitemap.xml** et **robots.txt** générés dynamiquement
- **Cache** via les headers HTTP

---

## 📝 Licence

Ce projet est un démonstrateur. Tous droits réservés.
