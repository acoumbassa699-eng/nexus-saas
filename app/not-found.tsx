import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30" />
      <div className="absolute left-1/2 top-1/3 h-[400px] w-[500px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
      <div className="relative z-10 flex flex-col items-center text-center">
        <Link href="/" className="mb-8">
          <Logo size="lg" />
        </Link>
        <p className="gradient-text text-8xl font-bold">404</p>
        <h1 className="mt-4 text-2xl font-semibold">Page introuvable</h1>
        <p className="mt-2 max-w-md text-muted-foreground">
          La page que vous recherchez n'existe pas ou a été déplacée.
        </p>
        <div className="mt-8 flex gap-3">
          <Button variant="gradient" asChild>
            <Link href="/">Retour à l'accueil</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/docs">Consulter la docs</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
