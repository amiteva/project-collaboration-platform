import prisma from "@/lib/prisma";
import { requireAuth, withErrorHandling } from "@/lib/auth-helpers";
import { ok, notFound } from "@/lib/api-response";

export const GET = withErrorHandling(async (request, { params }) => {
  await requireAuth();

  const id = parseInt((await params).id, 10);
  if (Number.isNaN(id)) return notFound("Project not found");

  const project = await prisma.project.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      description: true,
    },
  });

  if (!project) return notFound("Project not found");
  return ok(project);
});
