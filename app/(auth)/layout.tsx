import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/ui/logo";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Authentification",
  description: "Connectez-vous ou créez votre compte Nexus.",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col lg:flex-row">
      {/* Left: branding panel */}
      <div className="relative hidden flex-1 flex-col justify-between overflow-hidden border-r border-border bg-card/30 p-12 lg:flex">
        <div className="absolute inset-0 -z-10">
          <div className="absolute left-1/4 top-1/4 h-[500px] w-[500px] rounded-full bg-primary/20 blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 h-[400px] w-[400px] rounded-full bg-blue-500/10 blur-[100px]" />
          <div className="absolute inset-0 grid-bg opacity-40" />
        </div>

        <Link href="/" className="flex items-center">
          <Logo size="lg" />
        </Link>

        <div className="max-w-md">
          <h2 className="text-balance text-3xl font-bold leading-tight">
            La plateforme SaaS qui{" "}
            <span className="gradient-text">propulse votre croissance</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            Rejoignez plus de 150 000 professionnels qui utilisent Nexus pour
            gérer leurs projets, équipes et paiements en un seul endroit.
          </p>
          <div className="mt-8 space-y-3">
            {[
              "Configuration en 2 minutes",
              "Plan gratuit pour toujours",
              "Sécurité de niveau entreprise",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-success/20">
                  <svg className="h-3 w-3 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <span className="text-muted-foreground">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {[1, 3, 5, 7].map((n) => (
              <img
                key={n}
                src={`https://i.pravatar.cc/150?img=${n}`}
                alt=""
                className="h-8 w-8 rounded-full border-2 border-background object-cover"
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            Rejoint par des milliers d'équipes
          </p>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="mb-8 flex justify-center lg:hidden">
            <Link href="/">
              <Logo size="md" />
            </Link>
          </div>
          {children}
          <p className="mt-8 text-center text-xs text-muted-foreground">
            En continuant, vous acceptez nos{" "}
            <Link href="/terms" className="underline hover:text-foreground">
              conditions
            </Link>{" "}
            et notre{" "}
            <Link href="/privacy" className="underline hover:text-foreground">
              politique de confidentialité
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
