"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { clearAdminSession, createAdminSession, requireAdminSession } from "@/server/admin-auth";
import { db } from "@/server/db";

const updateSourceSchema = z.object({
  sourceId: z.string().min(1),
  feedUrl: z.string().url(),
  fetchIntervalMinutes: z.number().int().min(5).max(1_440),
  commentUrlPattern: z.string().trim().max(300).optional(),
  enabled: z.boolean(),
  hasComments: z.boolean(),
});

export async function loginAdminAction(formData: FormData): Promise<void> {
  const password = String(formData.get("password") ?? "");

  const success = await createAdminSession(password);
  if (!success) {
    redirect("/admin?error=invalid_credentials");
  }

  redirect("/admin?ok=logged_in");
}

export async function logoutAdminAction(): Promise<void> {
  await clearAdminSession();
  redirect("/admin?ok=logged_out");
}

export async function updateSourceAction(formData: FormData): Promise<void> {
  try {
    await requireAdminSession();
  } catch {
    redirect("/admin?error=unauthorized");
  }

  const sourceId = String(formData.get("sourceId") ?? "").trim();
  const feedUrl = String(formData.get("feedUrl") ?? "").trim();
  const commentUrlPatternRaw = String(formData.get("commentUrlPattern") ?? "").trim();
  const interval = Number(formData.get("fetchIntervalMinutes") ?? NaN);

  const parsed = updateSourceSchema.safeParse({
    sourceId,
    feedUrl,
    fetchIntervalMinutes: interval,
    commentUrlPattern: commentUrlPatternRaw || undefined,
    enabled: formData.get("enabled") === "on",
    hasComments: formData.get("hasComments") === "on",
  });

  if (!parsed.success) {
    redirect("/admin?error=invalid_source_data");
  }

  const { enabled, hasComments, commentUrlPattern, fetchIntervalMinutes } = parsed.data;

  try {
    await db.source.update({
      where: { id: sourceId },
      data: {
        feedUrl,
        enabled,
        hasComments,
        commentUrlPattern: commentUrlPattern ?? null,
        fetchIntervalMinutes,
      },
    });

    revalidateTag("sources", "max");
    revalidateTag("articles", "max");
    revalidatePath("/");
    revalidatePath("/sources");
    revalidatePath("/admin");
    redirect("/admin?ok=source_updated");
  } catch {
    redirect("/admin?error=update_failed");
  }
}
