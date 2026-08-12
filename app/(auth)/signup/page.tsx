"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, Eye, EyeOff, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SocialAuthButtons } from "@/components/auth/social-buttons";
import { toast } from "@/hooks/use-toast";
import { isValidEmail } from "@/lib/utils";
import { signup } from "@/lib/auth-client";

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [accepted, setAccepted] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [form, setForm] = React.useState({
    name: "",
    email: "",
    password: "",
  });

  const passwordChecks = {
    length: form.password.length >= 8,
    upper: /[A-Z]/.test(form.password),
    number: /\d/.test(form.password),
  };
  const passwordStrength =
    Object.values(passwordChecks).filter(Boolean).length;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name) e.name = "Le nom est requis";
    if (!form.email) e.email = "L'email est requis";
    else if (!isValidEmail(form.email)) e.email = "Email invalide";
    if (!form.password) e.password = "Le mot de passe est requis";
    else if (form.password.length < 8)
      e.password = "Minimum 8 caractères";
    if (!accepted) e.terms = "Veuillez accepter les conditions";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const result = await signup(form.name, form.email, form.password);
    setLoading(false);
    if (!result.success) {
      toast({
        title: "Inscription échouée",
        description: result.error ?? "Impossible de créer le compte.",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Compte créé !",
      description: "Un email de vérification vous a été envoyé.",
      variant: "success",
    });
    router.push("/verify-email");
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Créer un compte</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Commencez gratuitement. Sans carte bancaire.
        </p>
      </div>

      <SocialAuthButtons />

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            ou avec votre email
          </span>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nom complet</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="name"
              placeholder="Alex Durand"
              className="pl-9"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="vous@exemple.com"
              className="pl-9"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Mot de passe</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className="pl-9 pr-9"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {form.password && (
            <div className="space-y-2 pt-1">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      passwordStrength > i
                        ? passwordStrength === 3
                          ? "bg-success"
                          : passwordStrength === 2
                          ? "bg-warning"
                          : "bg-destructive"
                        : "bg-muted"
                    }`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                <span className={passwordChecks.length ? "text-success" : "text-muted-foreground"}>
                  8+ caractères
                </span>
                <span className={passwordChecks.upper ? "text-success" : "text-muted-foreground"}>
                  Majuscule
                </span>
                <span className={passwordChecks.number ? "text-success" : "text-muted-foreground"}>
                  Chiffre
                </span>
              </div>
            </div>
          )}
          {errors.password && (
            <p className="text-xs text-destructive">{errors.password}</p>
          )}
        </div>

        <label className="flex items-start gap-2 cursor-pointer">
          <button
            type="button"
            onClick={() => setAccepted((v) => !v)}
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
              accepted ? "bg-primary border-primary" : "border-input"
            }`}
          >
            {accepted && <Check className="h-3 w-3 text-white" />}
          </button>
          <span className="text-sm text-muted-foreground">
            J'accepte les{" "}
            <Link href="/terms" className="text-primary hover:underline">
              conditions générales
            </Link>{" "}
            et la{" "}
            <Link href="/privacy" className="text-primary hover:underline">
              politique de confidentialité
            </Link>
          </span>
        </label>
        {errors.terms && (
          <p className="text-xs text-destructive">{errors.terms}</p>
        )}

        <Button type="submit" variant="gradient" className="h-11 w-full" loading={loading}>
          {loading ? "Création du compte..." : "Créer mon compte"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Déjà un compte ?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Se connecter
        </Link>
      </p>
    </div>
  );
}
