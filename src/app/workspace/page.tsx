import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { FirstWorkspace } from "./first-workspace";

export default async function WorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const dashboard = (await searchParams).view === "dashboard";
  const workspace = await prisma.workspace.findFirst({
    where: {
      OR: [
        { ownerId: session.user.id },
        { members: { some: { userId: session.user.id } } },
      ],
    },
    orderBy: { updatedAt: "desc" },
    select: {
      slug: true,
      boards: {
        orderBy: { updatedAt: "desc" },
        take: 1,
        select: { id: true },
      },
    },
  });

  if (!workspace) {
    return <FirstWorkspace name={session.user.name} dashboard={dashboard} />;
  }

  const board = workspace.boards[0];
  const target = dashboard || !board ? "dashboard" : `board/${board.id}`;
  redirect(`/workspace/${workspace.slug}/${target}`);
}
