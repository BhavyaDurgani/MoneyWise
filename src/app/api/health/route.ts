import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/backend/env";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "MoneyWise",
    dbConfigured: isDatabaseConfigured(),
  });
}
