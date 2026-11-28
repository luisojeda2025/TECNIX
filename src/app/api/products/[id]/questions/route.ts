import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { readStoreConfig, writeStoreConfig } from "@/lib/store";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Debés iniciar sesión para realizar una pregunta." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  try {
    const body = await request.json();
    const questionText = String(body?.question || "").trim();

    if (questionText.length < 4) {
      return NextResponse.json(
        { error: "Escribí una pregunta más detallada." },
        { status: 400 }
      );
    }

    const current = readStoreConfig();
    const newQ = {
      id: `q-${crypto.randomBytes(4).toString("hex")}`,
      productId: id,
      author: session.name,
      question: questionText,
      createdAt: new Date().toISOString(),
    };

    const questions = [newQ, ...(current.questions || [])];
    writeStoreConfig({ ...current, questions });

    return NextResponse.json({ question: newQ, questions }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error enviando pregunta" }, { status: 400 });
  }
}
