# Guide d'intégration — Supabase & Stripe

Ce guide explique comment configurer Supabase (authentification + base de données) et Stripe (paiements) pour la plateforme Nexus SaaS. L'application fonctionne aussi en « mode démo » sans credentials — les données mock sont utilisées automatiquement.

## Table des matières

1. [Vue d'ensemble de l'architecture](#1-vue-densemble-de-larchitecture)
2. [Configuration des variables d'environnement](#2-configuration-des-variables-denvironnement)
3. [Installation de Supabase](#3-installation-de-supabase)
4. [Configuration OAuth (Google, GitHub, GitLab, Microsoft, Apple)](#4-configuration-oauth)
5. [Création des produits Stripe](#5-création-des-produits-stripe)
6. [Configuration des webhooks Stripe](#6-configuration-des-webhooks-stripe)
7. [Lancement en local](#7-lancement-en-local)
8. [Déploiement sur Vercel](#8-déploiement-sur-vercel)
9. [Sécurité — RLS et permissions](#9-sécurité--rls-et-permissions)
10. [Test des flux](#10-test-des-flux)

---

## 1. Vue d'ensemble de l'architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Next.js (App Router)                 │
│                                                          │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────────┐  │
│  │   Pages     │  │  API Routes │  │   Middleware      │  │
│  │  (Server/   │  │  (Route     │  │  (session refresh │  │
│  │   Client)   │  │  Handlers)  │  │   + route guard)  │  │
│  └──────┬──────┘  └──────┬──────┘  └────────┬─────────┘  │
│         │                │                   │            │
│  ┌──────▼───────────────▼───────────────────▼──────────┐ │
│  │                    lib/services                     │ │
│  │  auth-supabase.ts │ stripe/service.ts │ permissions │ │
│  └──────┬──────────────────────┬──────────────────────┘ │
└─────────┼──────────────────────┼─────────────────────────┘
          │                      │
          ▼                      ▼
  ┌───────────────┐      ┌───────────────┐
  │   Supabase    │      │    Stripe      │
  │  (Postgres +  │      │  (Checkout +   │
  │   Auth + RLS) │      │   Portal +     │
  │               │      │   Webhooks)    │
  └───────────────┘      └───────────────┘
```

**Clients Supabase** (voir `lib/supabase/`) :
- `server.ts` — client lié à la requête (cookie-based), pour Server Components et API routes.
- `client.ts` — client navigateur, pour les Client Components (auth, realtime).
- `admin.ts` — client service-role (bypass RLS), **uniquement** côté serveur dans les webhooks et jobs.

**Mode démo** : si `NEXT_PUBLIC_SUPABASE_URL` ou `NEXT_PUBLIC_SUPABASE_ANON_KEY` n'est pas défini, l'app utilise des données mock. Idem pour Stripe. Cela permet de lancer le projet sans aucune configuration.

---

## 2. Configuration des variables d'environnement

Copiez `.env.example` en `.env.local` puis remplissez les valeurs :

```bash
cp .env.example .env.local
```

### Variables requises

```ini
# Application
NEXT_PUBLIC_APP_URL=http://localhost:12000

# Supabase (public — visibles côté client)
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...

# Supabase (server-only — JAMAIS exposé côté client)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...

# Stripe (public)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Stripe (server-only)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Stripe Price IDs (voir §5)
STRIPE_PRICE_PRO_MONTHLY=price_...
STRIPE_PRICE_PRO_ANNUAL=price_...
STRIPE_PRICE_BUSINESS_MONTHLY=price_...
STRIPE_PRICE_BUSINESS_ANNUAL=price_...
STRIPE_PRICE_ENTERPRISE_MONTHLY=price_...
STRIPE_PRICE_ENTERPRISE_ANNUAL=price_...
```

> ⚠️ **Sécurité** : les variables préfixées `NEXT_PUBLIC_` sont embarquées dans le bundle client. Ne mettez JAMAIS `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY` ou `STRIPE_WEBHOOK_SECRET` dans une variable `NEXT_PUBLIC_`.

---

## 3. Installation de Supabase

### Option A — Supabase Cloud (recommandé)

1. Créez un compte sur [supabase.com](https://supabase.com).
2. Créez un nouveau projet.
3. Dans **Project Settings → API**, copiez :
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY`

### Option B — Supabase local (CLI)

```bash
# Installer la CLI
npm install -g supabase

# Initialiser Supabase dans le projet
supabase init

# Démarrer une instance locale (Docker requis)
supabase start

# Appliquer la migration
supabase db push
```

### Appliquer le schéma de base de données

Le schéma complet se trouve dans `supabase/migrations/0001_init.sql`.

- **Supabase Cloud** : ouvrez le **SQL Editor** dans le dashboard, collez le contenu du fichier `0001_init.sql`, et exécutez-le.
- **Supabase local** : `supabase db push` applique toutes les migrations du dossier `supabase/migrations/`.

Le script crée :
- 11 tables : `profiles`, `organizations`, `teams`, `team_members`, `projects`, `subscriptions`, `payments`, `invoices`, `notifications`, `settings`, `audit_logs`.
- 7 enums typés.
- Tous les index nécessaires.
- Un trigger `on_auth_user_created` qui crée automatiquement un profil quand un utilisateur s'inscrit.
- Des politiques **Row Level Security (RLS)** sur chaque table.

---

## 4. Configuration OAuth

### Google OAuth

1. Allez sur [Google Cloud Console](https://console.cloud.google.com/).
2. Créez un projet, puis **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
3. Type d'application : **Web application**.
4. **Authorized redirect URIs** :
   ```
   https://votre-projet.supabase.co/auth/v1/callback
   ```
5. Copiez le `Client ID` et `Client Secret`.
6. Dans le dashboard Supabase : **Authentication → Providers → Google**, activez-le et collez les credentials.

### GitHub OAuth

1. Allez sur [GitHub Developer Settings → OAuth Apps](https://github.com/settings/developers).
2. Créez une OAuth App :
   - **Homepage URL** : `http://localhost:12000` (ou votre URL de prod)
   - **Authorization callback URL** : `https://votre-projet.supabase.co/auth/v1/callback`
3. Copiez le `Client ID` et `Client Secret`.
4. Dans Supabase : **Authentication → Providers → GitHub**, activez et collez.

### Ajouter d'autres fournisseurs (GitLab, Microsoft, Apple)

L'architecture est prête — il suffit d'activer le fournisseur dans Supabase et l'API OAuth (`/api/auth/oauth`) l'accepte automatiquement. Les fournisseurs supportés : `google`, `github`, `gitlab`, `azure` (Microsoft), `apple`.

Pour GitLab : **Authentication → Providers → GitLab** dans Supabase.

Pour Microsoft : activez **Azure (Microsoft)** et configurez l'Azure AD App Registration.

Pour Apple : activez **Apple** dans Supabase, créez un Apple Developer account, configurez le Sign in with Apple.

### URL de redirection OAuth

L'URL de callback est `${NEXT_PUBLIC_APP_URL}/auth/callback`. Le handler (`app/auth/callback/route.ts`) échange le code contre une session puis redirige vers `next` (par défaut `/app/dashboard`).

> En production, ajoutez votre domaine de prod dans **Authentication → URL Configuration → Redirect URLs** dans Supabase.

---

## 5. Création des produits Stripe

Pour chaque plan payant (Pro, Business, Enterprise), créez un produit avec **deux prix** (mensuel et annuel) :

1. Allez sur le [dashboard Stripe](https://dashboard.stripe.com/products).
2. Créez un produit « Nexus Pro » :
   - Prix mensuel : 19 € / mois
   - Prix annuel : 190 € / an
3. Créez un produit « Nexus Business » :
   - Prix mensuel : 49 € / mois
   - Prix annuel : 490 € / an
4. Créez un produit « Nexus Entreprise » :
   - Prix mensuel : 99 € / mois
   - Prix annuel : 990 € / an

Copiez chaque `price_...` ID dans les variables d'environnement correspondantes (`STRIPE_PRICE_<PLAN>_<CYCLE>`).

> Le plan Gratuit n'a pas de prix Stripe — il est géré sans abonnement.

### Configuration du Customer Portal

1. Stripe Dashboard → **Settings → Billing → Customer Portal**.
2. Configurez les options (changement de plan, annulation, factures).
3. Activez les fonctionnalités souhaitées (upgrade/downgrade, cancel).

---

## 6. Configuration des webhooks Stripe

Le webhook sync automatiquement Stripe → Supabase.

1. Stripe Dashboard → **Developers → Webhooks → Add endpoint**.
2. **Endpoint URL** : `https://votre-domaine.com/api/webhooks/stripe`
3. Événements à écouter :
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
4. Copiez le **Signing Secret** (`whsec_...`) → `STRIPE_WEBHOOK_SECRET`.

### Webhook en local (Stripe CLI)

```bash
# Installer la CLI Stripe
stripe login

# Écouter et forwarder les événements vers votre serveur local
stripe listen --forward-to http://localhost:12000/api/webhooks/stripe
```

La CLI affiche un `whsec_...` temporaire — utilisez-le comme `STRIPE_WEBHOOK_SECRET` en local.

### Que fait le webhook ?

| Événement | Action |
|-----------|--------|
| `checkout.session.completed` | Sync l'abonnement dans Supabase |
| `customer.subscription.created/updated` | Met à jour `subscriptions` (plan, statut, période) |
| `customer.subscription.deleted` | Marque l'abonnement comme annulé |
| `invoice.payment_succeeded` | Enregistre un paiement + une facture dans Supabase |
| `invoice.payment_failed` | Met à jour le statut (past_due) |

Le webhook utilise le client admin (service role) pour bypass RLS lors de l'écriture — c'est sûr car le handler vérifie la signature Stripe.

---

## 7. Lancement en local

```bash
# 1. Installer les dépendances
npm install

# 2. Copier les variables d'environnement
cp .env.example .env.local
# → Éditez .env.local avec vos valeurs Supabase + Stripe

# 3. Lancer le serveur de développement
npm run dev
# → http://localhost:12000
```

**Sans credentials** : si `.env.local` ne contient pas les clés Supabase/Stripe, l'app démarre en mode démo avec données mock. Vous pouvez naviguer le site marketing, vous connecter (mock), et explorer le dashboard.

---

## 8. Déploiement sur Vercel

```bash
# Installer Vercel CLI
npm install -g vercel

# Déployer
vercel

# Déploiement production
vercel --prod
```

### Variables d'environnement sur Vercel

Dans **Vercel → Project Settings → Environment Variables**, ajoutez toutes les variables du `.env.example`. Assurez-vous que :
- `NEXT_PUBLIC_APP_URL` = votre URL de prod (ex: `https://nexus-saas.vercel.app`)
- L'URL de callback OAuth dans Supabase inclut l'URL de prod
- Le webhook Stripe pointe vers `https://votre-domaine.com/api/webhooks/stripe`

### Stripe webhook en production

Dans le dashboard Stripe, ajoutez un deuxième endpoint de webhook pour l'URL de production (ou modifiez l'endpoint existant).

---

## 9. Sécurité — RLS et permissions

### Row Level Security (RLS)

Chaque table a des politiques RLS qui garantissent qu'un utilisateur ne voit que **ses propres données** :

- **profiles** : lecture/écriture uniquement sur sa propre ligne (`auth.uid() = id`).
- **subscriptions/payments/invoices** : uniquement l'abonnement lié à l'utilisateur.
- **notifications/settings** : uniquement ses notifications/settings.
- **audit_logs** : insert-only (pas de update/delete côté client).
- **teams/team_members/projects** : visible par les membres de l'équipe / propriétaire de l'org.

Le client **admin** (service role) bypass RLS — utilisé uniquement par le webhook Stripe (vérifié par signature) et les jobs serveur.

### Système de permissions SaaS

Voir `lib/permissions/index.ts` :

| Plan | Projets | Membres | Analytics | Audit logs | SSO | Support |
|------|---------|---------|----------|------------|-----|---------|
| Free | 3 | 2 | Basique | ❌ | ❌ | Communauté |
| Pro | ∞ | 10 | Avancé | ❌ | ❌ | Prioritaire |
| Business | ∞ | ∞ | Avancé | ✅ | ✅ | Prioritaire |
| Enterprise | ∞ | ∞ | Avancé | ✅ | ✅ | Dédié 24/7 |

Côté serveur, utilisez les guards (`lib/permissions/guard.ts`) :
```typescript
import { requirePlanFeature, requireWithinLimit } from "@/lib/permissions/guard";

// Vérifier une fonctionnalité
const guard = requirePlanFeature(userPlan, "sso");
if (guard) return guard; // 403

// Vérifier une limite
const limitGuard = requireWithinLimit(userPlan, "projects", currentProjectCount);
if (limitGuard) return limitGuard; // 402
```

> Les permissions sont **toujours** vérifiées côté serveur. Le client ne fait que refléter l'état.

---

## 10. Test des flux

### Inscription / Connexion

```bash
# Inscription email/mot de passe
curl -X POST http://localhost:12000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Jean Dupont","email":"jean@test.com","password":"password123"}'

# Connexion email/mot de passe
curl -X POST http://localhost:12000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jean@test.com","password":"password123"}'

# OAuth (redirige vers Google/GitHub)
curl -X POST http://localhost:12000/api/auth/oauth \
  -H "Content-Type: application/json" \
  -d '{"provider":"google"}'
```

### Création d'abonnement (Stripe Checkout)

```bash
curl -X POST http://localhost:12000/api/billing/checkout \
  -H "Content-Type: application/json" \
  -b "nexus-session=mock" \
  -d '{"planId":"pro","billingCycle":"monthly"}'
# → Renvoie une URL Stripe Checkout (en mode Stripe) ou redirige (en mode mock)
```

### Portail client

```bash
curl -X POST http://localhost:12000/api/billing/portal \
  -b "nexus-session=mock"
# → Renvoie l'URL du Stripe Customer Portal
```

### Webhook Stripe (test local)

```bash
# Dans un terminal : forwarder les webhooks
stripe listen --forward-to http://localhost:12000/api/webhooks/stripe

# Dans un autre : déclencher un événement test
stripe trigger invoice.payment_succeeded
# → Le webhook sync l'abonnement dans Supabase
```

### Test end-to-end complet

1. Inscrivez-vous via `/signup` (ou OAuth).
2. Le profil est créé automatiquement dans Supabase (trigger).
3. Allez sur `/app/billing`, choisissez un plan → Checkout Stripe.
4. Après paiement, le webhook `invoice.payment_succeeded` sync l'abonnement dans `subscriptions` + enregistre le paiement et la facture.
5. Le dashboard reflète le nouveau plan et les permissions.
