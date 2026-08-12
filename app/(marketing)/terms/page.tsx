import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Conditions générales d'utilisation",
  description:
    "Conditions générales d'utilisation de Nexus. Les règles qui régissent l'utilisation de notre service.",
};

const sections = [
  {
    id: "acceptation",
    title: "1. Acceptation des conditions",
    content: `En accédant à Nexus ou en l'utilisant, vous acceptez les présentes conditions générales d'utilisation (CGU). Si vous n'acceptez pas ces conditions, vous ne pouvez pas utiliser le service.`,
  },
  {
    id: "definitions",
    title: "2. Définitions",
    content: `"Nexus", "nous", "notre" désignent ${siteConfig.author}. "Service" désigne la plateforme Nexus. "Utilisateur" ou "vous" désigne toute personne accédant au Service. "Contenu" désigne les données, projets et informations que vous créez.`,
  },
  {
    id: "compte",
    title: "3. Compte utilisateur",
    content: `Pour utiliser certaines fonctionnalités, vous devez créer un compte. Vous êtes responsable de la confidentialité de vos identifiants et de toutes les activités effectuées depuis votre compte. Vous devez avoir au moins 16 ans (ou l'âge de la majorité numérique dans votre pays) pour créer un compte.`,
  },
  {
    id: "abonnements",
    title: "4. Abonnements et facturation",
    content: `Le Service propose des abonnements payants (Pro, Business, Entreprise) avec facturation mensuelle ou annuelle. Les paiements sont traités via Stripe. Les abonnements se renouvellent automatiquement. Vous pouvez annuler à tout moment ; l'abonnement reste actif jusqu'à la fin de la période payée. Une garantie satisfait ou remboursé de 30 jours s'applique.`,
  },
  {
    id: "utilisation",
    title: "5. Conditions d'utilisation",
    content: `Vous vous engagez à ne pas : utiliser le Service à des fins illégales, tenter d'accéder non autorisé à nos systèmes, reproduire ou distribuer le Service, utiliser le Service pour envoyer du spam, ou collecter les données d'autres utilisateurs. Le non-respect peut entraîner la suspension immédiate.`,
  },
  {
    id: "proprieete",
    title: "6. Propriété intellectuelle",
    content: `Le Service et son contenu (logos, designs, code) sont la propriété de ${siteConfig.author}. Vous conservez tous les droits sur le Contenu que vous créez. En créant du Contenu, vous nous accordez une licence non exclusive pour l'héberger et l'afficher dans le cadre du Service.`,
  },
  {
    id: "donnees",
    title: "7. Données et confidentialité",
    content: `Votre utilisation est également soumise à notre Politique de confidentialité. Nous traitons vos données conformément au RGPD. Vous pouvez exporter ou supprimer vos données à tout moment depuis vos paramètres.`,
  },
  {
    id: "responsabilite",
    title: "8. Limitation de responsabilité",
    content: `Le Service est fourni "tel quel". Nous ne garantissons pas qu'il sera ininterrompu ou exempt d'erreurs. Dans la mesure permise par la loi, notre responsabilité est limitée au montant payé au cours des 12 derniers mois. Nous ne sommes pas responsables des pertes de données indirectes.`,
  },
  {
    id: "resiliation",
    title: "9. Résiliation",
    content: `Vous pouvez résilier votre compte à tout moment depuis vos paramètres. Nous pouvons suspendre ou résilier votre accès en cas de violation des présentes conditions, avec un préavis de 7 jours sauf en cas de violation grave.`,
  },
  {
    id: "modifications",
    title: "10. Modification des conditions",
    content: `Nous pouvons modifier ces conditions. Les changements matériels vous seront notifiés 30 jours avant leur entrée en vigueur. L'utilisation continue du Service vaut acceptation des conditions modifiées.`,
  },
  {
    id: "loi",
    title: "11. Loi applicable",
    content: `Les présentes conditions sont régies par le droit français. Tout litige relèvera des tribunaux de Paris, sous réserve des dispositions impératives applicables aux consommateurs.`,
  },
];

export default function TermsPage() {
  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 h-[300px] -z-10">
        <div className="absolute left-1/2 top-0 h-[300px] w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-[100px]" />
      </div>

      <section className="container-custom py-16">
        <Badge variant="outline" className="mb-4">Légal</Badge>
        <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          Conditions générales d'utilisation
        </h1>
        <p className="mt-4 text-muted-foreground">
          Dernière mise à jour : 1 août 2026
        </p>
        <p className="mt-6 max-w-2xl text-muted-foreground">
          Veuillez lire attentivement ces conditions avant d'utiliser Nexus.
          En accédant au service, vous acceptez d'être lié par ces termes.
        </p>
      </section>

      <section className="container-custom pb-20">
        <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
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
              <h2 className="text-lg font-semibold">Questions ?</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Pour toute question concernant ces conditions, contactez-nous :{" "}
                <a href={`mailto:${siteConfig.contact.email}`} className="text-primary hover:underline">
                  {siteConfig.contact.email}
                </a>
              </p>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
