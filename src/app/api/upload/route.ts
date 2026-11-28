import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { getSession } from "@/lib/auth";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const preset = String(formData.get("preset") || "product"); // product | banner

    if (!file) {
      return NextResponse.json({ error: "No se recibió archivo" }, { status: 400 });
    }

    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const id = crypto.randomBytes(6).toString("hex");

    // Video MP4
    if (file.type === "video/mp4" || file.name.toLowerCase().endsWith(".mp4")) {
      const fileName = `vid-${Date.now()}-${id}.mp4`;
      fs.writeFileSync(path.join(UPLOAD_DIR, fileName), buffer);
      return NextResponse.json({
        url: `/uploads/${fileName}`,
        mediaType: "VIDEO_MP4",
      });
    }

    // Adaptador inteligente de imágenes: convierte a WebP y ajusta al contenedor sin deformar
    const width = preset === "banner" ? 1400 : 800;
    const height = preset === "banner" ? 700 : 800;

    const processed = await sharp(buffer)
      .resize(width, height, {
        fit: "contain",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .webp({ quality: 86 })
      .toBuffer();

    const fileName = `${preset}-${Date.now()}-${id}.webp`;
    fs.writeFileSync(path.join(UPLOAD_DIR, fileName), processed);

    return NextResponse.json({
      url: `/uploads/${fileName}`,
      mediaType: "IMAGE",
      width,
      height,
    });
  } catch {
    return NextResponse.json(
      { error: "Error procesando archivo. Verificá que sea imagen o MP4 válido." },
      { status: 500 }
    );
  }
}
