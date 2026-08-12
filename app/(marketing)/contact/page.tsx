import type { Metadata } from "next";
import { Mail, Phone, MapPin, MessageSquare } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { siteConfig } from "@/config/site";
import { ContactForm } from "@/components/marketing/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Une question ? Notre équipe vous répond sous 24 heures. Contactez Nexus par email, téléphone ou via notre formulaire.",
};

const contactInfo = [
  {
    icon: Mail,
    label: "Email",
    value: siteConfig.contact.email,
    href: `mailto:${siteConfig.contact.email}`,
  },
  {
    icon: Phone,
    label: "Téléphone",
    value: siteConfig.contact.phone,
    href: `tel:${siteConfig.contact.phone.replace(/\s/g, "")}`,
  },
  {
    icon: MapPin,
    label: "Adresse",
    value: siteConfig.contact.address,
  },
];

export default function ContactPage() {
  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 h-[400px] -z-10">
        <div className="absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
      </div>

      <section className="container-custom py-20 text-center">
        <Badge variant="outline" className="mb-4">Contact</Badge>
        <h1 className="text-balance text-5xl font-bold tracking-tight sm:text-6xl">
          Parlons de votre
          <span className="gradient-text"> projet</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          Une question, une démo, un partenariat ? Notre équipe est là pour vous.
          Réponse garantie sous 24 heures.
        </p>
      </section>

      <section className="container-custom pb-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          {/* Contact info */}
          <div className="space-y-6">
            {contactInfo.map((info) => (
              <Card key={info.label} className="flex items-start gap-4 p-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl gradient-brand shadow-lg shadow-primary/20">
                  <info.icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {info.label}
                  </p>
                  {info.href ? (
                    <a
                      href={info.href}
                      className="mt-1 block text-lg font-semibold transition-colors hover:text-primary"
                    >
                      {info.value}
                    </a>
                  ) : (
                    <p className="mt-1 text-lg font-semibold">{info.value}</p>
                  )}
                </div>
              </Card>
            ))}

            <Card className="p-6">
              <div className="flex items-center gap-3">
                <MessageSquare className="h-5 w-5 text-primary" />
                <p className="font-medium">Support client</p>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Pour les demandes techniques, connectez-vous à votre espace
                et utilisez le canal de support dédié. Réponse prioritaire
                pour les abonnés Pro et supérieurs.
              </p>
            </Card>
          </div>

          {/* Form */}
          <Card className="p-8">
            <ContactForm />
          </Card>
        </div>
      </section>
    </div>
  );
}
