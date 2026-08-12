import { NextRequest, NextResponse } from "next/server";

export async function POST(_request: NextRequest) {
  const response = NextResponse.json(
    { success: true, message: "Déconnexion réussie" },
    { status: 200 }
  );
  response.cookies.delete("nexus-session");
  return response;
}
