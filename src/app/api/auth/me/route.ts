import { NextResponse } from "next/server";
import { getCurrentUser } from "@/backend/auth/session";
import { isDatabaseConfigured } from "@/backend/env";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ user: null, dbConfigured: false });
  }
  const user = await getCurrentUser();
  return NextResponse.json({ user, dbConfigured: true });
}
