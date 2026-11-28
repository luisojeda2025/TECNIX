import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const postalCode = String(body?.postalCode || "").replace(/\D/g, "");
    const totalWeightKg = Math.max(0.5, Number(body?.totalWeightKg || 1.5));
    const totalVolumeCm3 = Math.max(1000, Number(body?.totalVolumeCm3 || 6000));

    if (postalCode.length < 4) {
      return NextResponse.json(
        { error: "Ingresá un Código Postal argentino válido (4 dígitos)." },
        { status: 400 }
      );
    }

    // Peso volumétrico estándar (L*A*H / 4000) vs peso real
    const volumetricWeight = totalVolumeCm3 / 4000;
    const chargeableWeight = Math.max(totalWeightKg, volumetricWeight);

    const cpNum = Number(postalCode);
    let zoneName = "Interior del País";
    let baseRate = 12500;
    let eta = "3 a 6 días hábiles";

    if (cpNum >= 1000 && cpNum <= 1999) {
      zoneName = "CABA y GBA (desde Lanús Oeste)";
      baseRate = 5800;
      eta = "24 a 48 hs hábiles";
    } else if (cpNum >= 2000 && cpNum <= 5999) {
      zoneName = "Centro / Litoral (Córdoba, Santa Fe, Entre Ríos, Mendoza)";
      baseRate = 9800;
      eta = "2 a 4 días hábiles";
    } else if (cpNum >= 8000) {
      zoneName = "Patagonia Argentina";
      baseRate = 15900;
      eta = "4 a 7 días hábiles";
    }

    const autoCost = Math.round(baseRate + chargeableWeight * 1450);

    return NextResponse.json({
      postalCode,
      zoneName,
      chargeableWeightKg: Number(chargeableWeight.toFixed(2)),
      options: [
        {
          id: "AUTO_CORREO",
          carrier: "Andreani / Correo Argentino",
          cost: autoCost,
          eta,
        },
      ],
    });
  } catch {
    return NextResponse.json({ error: "Error calculando envío" }, { status: 400 });
  }
}
