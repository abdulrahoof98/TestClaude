import { NextResponse } from "next/server";
import { deleteEntry } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** DELETE /api/log/:id -> 204, or 404 if no such entry */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const removed = await deleteEntry(id);
  if (!removed) return NextResponse.json({ error: "Entry not found." }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
