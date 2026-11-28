import { NextResponse } from "next/server";
import {
  createSessionToken,
  registerNewUser,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim();
    const password = String(body?.password || "");

    if (name.length < 2 || !email.includes("@") || password.length < 6) {
      return NextResponse.json(
        { error: "Completá nombre, email válido y contraseña (mínimo 6 caracteres)." },
        { status: 400 }
      );
    }

    const result = registerNewUser(name, email, password);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    const token = createSessionToken(result.user);
    const response = NextResponse.json({ user: result.user }, { status: 201 });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production" && process.env.FORCE_HTTPS === "true",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Error al registrar usuario" }, { status: 400 });
  }
}
