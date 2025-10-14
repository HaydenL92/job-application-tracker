"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function createApplication(formData: FormData): Promise<void> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return;

  const companyName = String(formData.get("companyName") || "").trim();
  const jobTitle    = String(formData.get("jobTitle") || "").trim();
  const stage       = String(formData.get("stage") || "Applied");
  const location    = String(formData.get("location") || "").trim();
  if (!companyName || !jobTitle) return;

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return;

  // find-or-create company (works whether or not name is unique)
  let company = await prisma.company.findFirst({ where: { name: companyName } });
  if (!company) company = await prisma.company.create({ data: { name: companyName } });

  const posting = await prisma.jobPosting.create({
    data: { companyId: company.id, title: jobTitle, location: location || null },
  });

  await prisma.application.create({
    data: { userId: user.id, postingId: posting.id, stage: stage as any },
  });

  revalidatePath("/applications");
}

export async function updateStage(appId: string, stage: string): Promise<void> {
  const session = await getServerSession(authOptions);
  if (!session) return;

  await prisma.application.update({
    where: { id: appId },
    data: { stage: stage as any },
  });

  revalidatePath("/applications");
}

export async function deleteApplication(appId: string): Promise<void> {
  const session = await getServerSession(authOptions);
  if (!session) return;

  await prisma.activityLog.deleteMany({ where: { applicationId: appId } });
  await prisma.attachment.deleteMany({ where: { applicationId: appId } });
  await prisma.application.delete({ where: { id: appId } });

  revalidatePath("/applications");
}
