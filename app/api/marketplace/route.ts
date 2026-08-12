import { NextRequest } from "next/server";
import { success } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { mockMarketplaceApps, connectorBranding } from "@/lib/integrations-mock-data";
import type { MarketplaceApp } from "@/types/integrations";

// Decorate DB rows with UI branding (logo emoji + color) from the registry.
function withBranding(apps: MarketplaceApp[]): MarketplaceApp[] {
  return apps.map((a) => {
    const b = connectorBranding[a.connectorId];
    return b ? { ...a, logoEmoji: b.logoEmoji, color: b.color } : a;
  });
}

// GET /api/marketplace — browse the catalog of installable apps (public read).
// Supports ?category= and ?q= filters.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q")?.toLowerCase();

  let apps: MarketplaceApp[] = mockMarketplaceApps;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      let query = supabase
        .from("marketplace_apps")
        .select("*")
        .eq("status", "published")
        .order("featured", { ascending: false });
      if (category) query = query.eq("category", category);
      const { data } = await query as unknown as { data: MarketplaceApp[] | null };
      if (data && data.length > 0) apps = withBranding(data);
    }
  }

  let filtered = apps;
  if (category) filtered = filtered.filter((a) => a.category === category);
  if (q) {
    filtered = filtered.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q) ||
        a.developer?.toLowerCase().includes(q)
    );
  }

  const featured = filtered.filter((a) => a.featured);
  const categories = Array.from(new Set(apps.map((a) => a.category)));

  return success({ apps: filtered, featured, categories, total: filtered.length });
}
