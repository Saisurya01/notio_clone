import { bootstrapSession } from "@/lib/auth/session";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await bootstrapSession();
  return NextResponse.json(session);
}
