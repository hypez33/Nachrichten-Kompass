import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { env } from "@/lib/env";
import { ingestEnabledSources } from "@/server/ingest";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: unknown = {};
  try {
    payload = await request.json();
  } catch {
    payload = {};
  }

  const body =
    payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};

  const force = typeof body.force === "boolean" ? body.force : false;
  const sourceId = typeof body.sourceId === "string" ? body.sourceId : undefined;

  try {
    const summary = await ingestEnabledSources({ force, sourceId });

    revalidateTag("articles", "max");
    revalidatePath("/");
    revalidatePath("/sources");

    return NextResponse.json(summary, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown ingest error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

function isAuthorized(request: NextRequest): boolean {
  const bearer = request.headers.get("authorization");
  const tokenFromHeader = bearer?.startsWith("Bearer ")
    ? bearer.replace("Bearer ", "")
    : null;

  const tokenFromQuery = request.nextUrl.searchParams.get("token");

  return tokenFromHeader === env.INGEST_TOKEN || tokenFromQuery === env.INGEST_TOKEN;
}
