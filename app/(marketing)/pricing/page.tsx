import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { plans, faqData } from "@/lib/data";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Tarification",
  description:
    "Des tarifs simples et transparents. Choisissez le plan qui correspond à vos besoins : Gratuit, Pro, Business ou Entreprise.",
};

export default function PricingPage() {
  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 h-[400px] -z-10">
        <div className="absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
      </div>

      <section className="container-custom py-20 text-center">
        <Badge variant="outline" className="mb-4">
          Tarification
        </Badge>
        <h1 className="text-balance text-5xl font-bold tracking-tight sm:text-6xl">
          Des tarifs simples,
          <br />
          <span className="gradient-text"> transparents</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          Commencez gratuitement. Évoluez quand vous êtes prêt. Sans frais cachés,
          sans engagement.
        </p>
      </section>

      <section className="container-custom pb-20">
        <div className="grid gap-6 lg:grid-cols-4">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={`relative flex flex-col p-6 ${
                plan.popular ? "border-primary/50 card-glow lg:scale-[1.03]" : ""
              } ${plan.highlight ? "border-blue-500/30" : ""}`}
            >
              {plan.popular && (
                <Badge variant="gradient" className="absolute -top-3 left-1/2 -translate-x-1/2 gap-1">
                  <Sparkles className="h-3 w-3" />
                  Populaire
                </Badge>
              )}
              {plan.highlight && (
                <Badge variant="outline" className="absolute -top-3 left-1/2 -translate-x-1/2 border-blue-500/40 text-blue-400">
                  Sur mesure
                </Badge>
              )}

              <div className="mb-6">
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {plan.description}
                </p>
              </div>

              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">
                    {plan.monthlyPrice === 0
                      ? "0€"
                      : formatCurrency(plan.monthlyPrice)}
                  </span>
                  <span className="text-sm text-muted-foreground">/mois</span>
                </div>
                {plan.annualPrice > 0 && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    ou {formatCurrency(plan.annualPrice)}/an
                    <span className="text-success"> (2 mois offerts)</span>
                  </p>
                )}
              </div>

              <Button
                variant={plan.popular ? "gradient" : "outline"}
                className="w-full"
                asChild
              >
                <Link href="/signup">
                  {plan.monthlyPrice === 0 ? "Commencer gratuitement" : "Choisir " + plan.name}
                </Link>
              </Button>

              <div className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span className="text-sm text-muted-foreground">{feature}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Comparison table */}
      <section className="container-custom py-12">
        <h2 className="mb-8 text-center text-3xl font-bold">
          Comparaison des plans
        </h2>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="p-4 text-left font-medium">Fonctionnalité</th>
                {plans.map((p) => (
                  <th key={p.id} className="p-4 text-center font-medium">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { label: "Projets", values: ["3", "Illimités", "Illimités", "Illimités"] },
                { label: "Membres équipe", values: ["2", "10", "Illimités", "Illimités"] },
                { label: "Stockage", values: ["1 Go", "50 Go", "200 Go", "Illimité"] },
                { label: "Appels API / mois", values: ["1 K", "50 K", "Illimité", "Illimité"] },
                { label: "Analyses avancées", values: [false, true, true, true] },
                { label: "SSO (SAML)", values: [false, false, true, true] },
                { label: "Audit logs", values: [false, false, true, true] },
                { label: "Support prioritaire", values: [false, true, true, true] },
                { label: "Support 24/7 dédié", values: [false, false, false, true] },
                { label: "SLA garanti", values: ["—", "—", "99,9%", "99,99%"] },
              ].map((row, i) => (
                <tr key={i} className="border-b border-border last:border-0">
                  <td className="p-4 font-medium">{row.label}</td>
                  {row.values.map((v, j) => (
                    <td key={j} className="p-4 text-center text-muted-foreground">
                      {v === true ? (
                        <Check className="mx-auto h-4 w-4 text-success" />
                      ) : v === false ? (
                        <span className="text-muted-foreground/40">—</span>
                      ) : (
                        v
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-custom py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-8 text-center text-3xl font-bold">
            Questions fréquentes
          </h2>
          <div className="space-y-3">
            {faqData.slice(0, 6).map((faq, i) => (
              <details
                key={i}
                className="group rounded-lg border border-border bg-card p-4 transition-colors open:border-primary/30"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {faq.question}
                </summary>
                <p className="mt-3 text-sm text-muted-foreground">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container-custom py-20">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 text-center sm:p-16">
          <div className="absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
          <h2 className="relative text-balance text-4xl font-bold tracking-tight">
            Une question sur nos tarifs ?
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            Notre équipe vous aide à choisir le plan adapté à votre organisation.
          </p>
          <div className="relative mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button variant="gradient" size="xl" asChild>
              <Link href="/contact">
                Contacter l'équipe
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
