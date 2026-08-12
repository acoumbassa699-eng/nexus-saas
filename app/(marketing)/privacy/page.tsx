import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description:
    "Politique de confidentialité de Nexus. Comment nous collectons, utilisons et protégeons vos données personnelles.",
};

const sections = [
  {
    id: "collecte",
    title: "1. Collecte des données",
    content: `Nous collectons les données que vous nous fournissez directement : nom, adresse email, informations de facturation, et contenu que vous créez sur la plateforme. Nous collectons également des données techniques (adresse IP, type de navigateur, pages visitées) via des cookies pour améliorer l'expérience.`,
  },
  {
    id: "utilisation",
    title: "2. Utilisation des données",
    content: `Vos données sont utilisées pour : fournir et améliorer le service, gérer votre compte et vos abonnements, traiter les paiements, vous envoyer des notifications et communications, assurer la sécurité, et respecter nos obligations légales.`,
  },
  {
    id: "base-legale",
    title: "3. Base légale (RGPD)",
    content: `Conformément au RGPD, nous traitons vos données sur la base : de votre consentement, de l'exécution d'un contrat (votre abonnement), de notre intérêt légitime (sécurité, amélioration du service), et du respect d'obligations légales.`,
  },
  {
    id: "partage",
    title: "4. Partage des données",
    content: `Nous ne vendons jamais vos données. Nous les partageons uniquement avec : nos prestataires de paiement (Stripe), nos fournisseurs d'hébergement (Vercel, AWS), les autorités si la loi l'exige, et un acquéreur potentiel en cas de fusion (avec votre notification).`,
  },
  {
    id: "securite",
    title: "5. Sécurité",
    content: `Vos données sont protégées par un chiffrement AES-256 au repos et TLS 1.3 en transit. Nous appliquons l'authentification à deux facteurs, des audits de sécurité réguliers, des sauvegardes chiffrées, et une politique de moindre privilège pour l'accès interne.`,
  },
  {
    id: "conservation",
    title: "6. Conservation des données",
    content: `Nous conservons vos données tant que votre compte est actif. Après suppression, les données sont définitivement effacées dans un délai de 30 jours, sauf obligation légale de conservation (factures : 10 ans).`,
  },
  {
    id: "droits",
    title: "7. Vos droits",
    content: `Conformément au RGPD, vous disposez des droits : d'accès, de rectification, d'effacement, de limitation, de portabilité, d'opposition, et de retrait du consentement. Pour les exercer, contactez-nous à ${siteConfig.contact.email}.`,
  },
  {
    id: "cookies",
    title: "8. Cookies",
    content: `Nous utilisons des cookies essentiels (session, sécurité), de performance (analytics anonymisés), et fonctionnels (préférences). Vous pouvez gérer vos préférences depuis les paramètres de votre navigateur ou notre bannière de consentement.`,
  },
  {
    id: "rgpd",
    title: "9. Conformité RGPD",
    content: `Nexus est pleinement conforme au Règlement Général sur la Protection des Données (RGPD) et à la Loi Informatique et Libertés. Nous avons désigné un Délégué à la Protection des Données (DPO) joignable à dpo@nexus-saas.com. La CNIL est l'autorité de contrôle.`,
  },
  {
    id: "modifications",
    title: "10. Modifications",
    content: `Cette politique peut être mise à jour. Nous vous notifierons tout changement matériel par email et dans l'application au moins 30 jours avant son entrée en vigueur.`,
  },
];

export default function PrivacyPage() {
  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 h-[300px] -z-10">
        <div className="absolute left-1/2 top-0 h-[300px] w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-[100px]" />
      </div>

      <section className="container-custom py-16">
        <Badge variant="outline" className="mb-4">Légal</Badge>
        <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          Politique de confidentialité
        </h1>
        <p className="mt-4 text-muted-foreground">
          Dernière mise à jour : 1 août 2026
        </p>
        <p className="mt-6 max-w-2xl text-muted-foreground">
          Chez Nexus, nous prenons votre vie privée au sérieux. Cette politique
          explique comment nous collectons, utilisons et protégeons vos données
          personnelles.
        </p>
      </section>

      <section className="container-custom pb-20">
        <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
          {/* TOC */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <Card className="p-4">
              <p className="mb-3 text-sm font-semibold">Table des matières</p>
              <nav className="space-y-1">
                {sections.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="block rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {s.title}
                  </a>
                ))}
              </nav>
            </Card>
          </aside>

          <div className="space-y-8">
            {sections.map((section) => (
              <div key={section.id} id={section.id} className="scroll-mt-24">
                <h2 className="text-xl font-semibold">{section.title}</h2>
                <p className="mt-3 leading-relaxed text-muted-foreground">
                  {section.content}
                </p>
              </div>
            ))}

            <Card className="p-6 border-primary/30">
              <h2 className="text-lg font-semibold">Contact</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Pour toute question relative à vos données personnelles,
                contactez notre DPO :{" "}
                <a href="mailto:dpo@nexus-saas.com" className="text-primary hover:underline">
                  dpo@nexus-saas.com
                </a>
              </p>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
