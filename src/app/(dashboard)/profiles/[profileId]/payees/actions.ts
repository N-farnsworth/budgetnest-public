"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ActionResult } from "@/lib/action-result";

export async function createPayeeAlias(
  profileId: string,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const rawPayee = (formData.get("rawPayee") as string | null)?.trim() ?? "";
  const displayName = (formData.get("displayName") as string | null)?.trim() ?? "";

  if (rawPayee.length === 0) {
    return { success: false, error: "Raw payee name is required." };
  }

  if (displayName.length === 0) {
    return { success: false, error: "Display name is required." };
  }

  if (rawPayee.length > 200) {
    return { success: false, error: "Raw payee name must be 200 characters or fewer." };
  }

  if (displayName.length > 100) {
    return { success: false, error: "Display name must be 100 characters or fewer." };
  }

  const existing = await prisma.payeeAlias.findUnique({
    where: { profileId_rawPayee: { profileId, rawPayee } },
  });

  if (existing) {
    return { success: false, error: `An alias for "${rawPayee}" already exists.` };
  }

  await prisma.payeeAlias.create({
    data: { profileId, rawPayee, displayName },
  });

  revalidatePath(`/profiles/${profileId}/payees`);
  return { success: true };
}

export async function deletePayeeAlias(
  profileId: string,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const aliasId = formData.get("aliasId") as string | null;

  if (!aliasId) {
    return { success: false, error: "Alias ID is required." };
  }

  await prisma.payeeAlias.deleteMany({
    where: { id: aliasId, profileId },
  });

  revalidatePath(`/profiles/${profileId}/payees`);
  return { success: true };
}
