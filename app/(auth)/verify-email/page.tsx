"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";

export default function VerifyEmailPage() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [code, setCode] = React.useState(["", "", "", "", "", ""]);
  const inputs = React.useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (i: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...code];
    next[i] = value;
    setCode(next);
    if (value && i < 5) inputs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !code[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    setLoading(false);
    toast({
      title: "Email vérifié !",
      description: "Votre compte est maintenant actif.",
      variant: "success",
    });
    router.push("/app/dashboard");
  };

  const resend = async () => {
    toast({
      title: "Email renvoyé",
      description: "Un nouveau code vient de vous être envoyé.",
    });
  };

  return (
    <div className="text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/15">
        <Mail className="h-8 w-8 text-primary" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight">Vérifiez votre email</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Nous avons envoyé un code à 6 chiffres à votre adresse email.
        <br />
        Entrez-le ci-dessous pour confirmer votre compte.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-6">
        <div className="flex justify-center gap-2 sm:gap-3">
          {code.map((digit, i) => (
            <Input
              key={i}
              ref={(el) => {
                inputs.current[i] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className="h-14 w-12 rounded-lg border-border bg-card text-center text-xl font-bold focus:border-primary sm:h-16 sm:w-14"
            />
          ))}
        </div>

        <Button type="submit" variant="gradient" className="h-11 w-full" loading={loading}>
          {loading ? "Vérification..." : "Vérifier mon email"}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        Vous n'avez pas reçu le code ?{" "}
        <button
          onClick={resend}
          className="font-medium text-primary hover:underline"
        >
          Renvoyer
        </button>
      </p>
    </div>
  );
}
