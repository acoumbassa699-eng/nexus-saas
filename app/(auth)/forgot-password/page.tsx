"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { isValidEmail } from "@/lib/utils";
import { forgotPassword } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState("");

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!email) {
      setError("L'email est requis");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Email invalide");
      return;
    }
    setError("");
    setLoading(true);
    const result = await forgotPassword(email);
    setLoading(false);
    if (!result.success) {
      toast({
        title: "Erreur",
        description: result.error ?? "Impossible d'envoyer l'email.",
        variant: "destructive",
      });
      return;
    }
    setSent(true);
    toast({
      title: "Email envoyé",
      description: "Vérifiez votre boîte de réception.",
      variant: "success",
    });
  };

  if (sent) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-success/15">
          <CheckCircle2 className="h-8 w-8 text-success" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Vérifiez votre email</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Nous avons envoyé un lien de réinitialisation à
          <br />
          <span className="font-medium text-foreground">{email}</span>
        </p>
        <p className="mt-4 text-sm text-muted-foreground">
          Le lien expire dans 1 heure. Pensez à vérifier vos spams.
        </p>
        <Button
          variant="outline"
          className="mt-8"
          onClick={() => router.push("/login")}
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à la connexion
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <Link
          href="/login"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">
          Mot de passe oublié
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Entrez votre email et nous vous enverrons un lien de réinitialisation.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="vous@exemple.com"
              className="pl-9"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        <Button type="submit" variant="gradient" className="h-11 w-full" loading={loading}>
          {loading ? "Envoi..." : "Envoyer le lien"}
        </Button>
      </form>
    </div>
  );
}
