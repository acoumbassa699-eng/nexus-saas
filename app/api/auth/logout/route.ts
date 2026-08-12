import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export async function POST(_request: NextRequest) {
  // ---- Supabase mode ----
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { success: true, message: "Déconnexion réussie" },
        { status: 200 }
      );
    }
  }

  // ---- Mock mode ----
  const response = NextResponse.json(
    { success: true, message: "Déconnexion réussie" },
    { status: 200 }
  );
  response.cookies.delete("nexus-session");
  return response;
}
