"use client";

import * as React from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";

export function ContactForm() {
  const [loading, setLoading] = React.useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    toast({
      title: "Message envoyé !",
      description: "Nous vous répondrons sous 24 heures.",
      variant: "success",
    });
    (e.target as HTMLFormElement).reset();
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="firstName">Prénom *</Label>
          <Input id="firstName" name="firstName" placeholder="Alex" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Nom *</Label>
          <Input id="lastName" name="lastName" placeholder="Durand" required />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email *</Label>
        <Input id="email" name="email" type="email" placeholder="alex@entreprise.com" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="company">Entreprise</Label>
        <Input id="company" name="company" placeholder="Nexus Inc." />
      </div>
      <div className="space-y-2">
        <Label htmlFor="subject">Sujet *</Label>
        <Input id="subject" name="subject" placeholder="Comment puis-je vous aider ?" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="message">Message *</Label>
        <Textarea
          id="message"
          name="message"
          placeholder="Décrivez votre demande en détail..."
          rows={6}
          required
        />
      </div>
      <Button type="submit" variant="gradient" size="lg" className="w-full" loading={loading}>
        {!loading && <Send className="h-4 w-4" />}
        {loading ? "Envoi en cours..." : "Envoyer le message"}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        En soumettant ce formulaire, vous acceptez notre{" "}
        <a href="/privacy" className="underline hover:text-foreground">
          politique de confidentialité
        </a>
        .
      </p>
    </form>
  );
}
