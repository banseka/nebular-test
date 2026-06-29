"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { enrollStudentInCohort } from "@/lib/domain/enrollments";
import { enrollmentSchema } from "@/lib/validation/enrollments";

export async function enrollInCohort(formData: FormData) {
  const session = await getServerSession(authOptions);
  const programId = formData.get("programId");

  if (typeof programId !== "string") {
    redirect("/programs?error=Missing%20programId");
  }

  if (!session) {
    redirect(`/auth/signin?callbackUrl=${encodeURIComponent(`/programs/${programId}`)}`);
  }

  const parsed = enrollmentSchema.safeParse({
    cohortId: formData.get("cohortId"),
  });

  if (!parsed.success) {
    redirect(`/programs/${programId}?error=${encodeURIComponent(parsed.error.errors[0].message)}`);
  }

  try {
    await enrollStudentInCohort(
      { id: session.user.id, role: session.user.role },
      parsed.data,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Enrollment failed";
    redirect(`/programs/${programId}?error=${encodeURIComponent(message)}`);
  }

  revalidatePath(`/programs/${programId}`);
  revalidatePath("/my-programs");
  redirect(`/programs/${programId}?enrolled=1`);
}
