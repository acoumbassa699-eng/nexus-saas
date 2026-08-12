"use client";

import * as React from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function VerifyEmailPage() {
  return (
    <div className="text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/15">
        <Mail className="h-8 w-8 text-primary" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight">Vérifiez votre email</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Nous avons envoyé un lien de confirmation à votre adresse email.
        <br />
        Cliquez sur le lien dans l&apos;email pour activer votre compte.
      </p>

      <div className="mt-8 space-y-3">
        <Link href="/login" className="block">
          <Button variant="gradient" className="h-11 w-full">
            J&apos;ai vérifié — me connecter
          </Button>
        </Link>
        <p className="text-sm text-muted-foreground">
          Vous n&apos;avez pas reçu l&apos;email ?{" "}
          <Link href="/signup" className="font-medium text-primary hover:underline">
            Réessayer
          </Link>
        </p>
      </div>
    </div>
  );
}
