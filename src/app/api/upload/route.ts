import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { getCurrentUser } from "@/lib/auth";
import { generateId, readDemoDb, writeDemoDb } from "@/lib/demo-store";
import type { AssetFileType } from "@/lib/types";

function detectFileType(filename: string, fallback: AssetFileType): AssetFileType {
  const ext = path.extname(filename).toLowerCase();
  if ([".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic"].includes(ext)) {
    return fallback === "LOGO" ? "LOGO" : "PHOTOS";
  }
  if ([".mp4", ".mov", ".webm", ".avi", ".mkv"].includes(ext)) {
    return "VIDEO";
  }
  if ([".svg", ".ai", ".eps"].includes(ext)) {
    return "LOGO";
  }
  if (ext === ".pdf") {
    return fallback === "CHARTE" || fallback === "DEVIS" || fallback === "CONTRACT"
      ? fallback
      : "PDF";
  }
  return fallback;
}

function sanitizeFilename(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Accès réservé aux Co-Fondateurs." },
      { status: 403 }
    );
  }

  try {
    const formData = await request.formData();
    const clientId = String(formData.get("clientId") || "").trim();
    const requestedType = (String(formData.get("fileType") || "PHOTOS") ||
      "PHOTOS") as AssetFileType;
    const files = formData.getAll("files") as File[];

    if (!clientId || files.length === 0) {
      return NextResponse.json(
        { error: "Client et au moins un fichier requis." },
        { status: 400 }
      );
    }

    const db = readDemoDb();
    const client = db.clients.find((c) => c.id === clientId);
    if (!client) {
      return NextResponse.json(
        { error: "Client introuvable." },
        { status: 404 }
      );
    }

    const isVercel = process.env.VERCEL === "1";
    const uploadDir = path.join(process.cwd(), "public", "uploads", clientId);
    if (!isVercel) {
      await fs.mkdir(uploadDir, { recursive: true });
    }

    const createdAssets = [];

    for (const file of files) {
      if (!(file instanceof File) || file.size === 0) continue;

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const safeName = sanitizeFilename(file.name) || `fichier_${Date.now()}`;
      const storedFilename = `${Date.now()}-${safeName}`;

      let fileUrl: string;
      if (isVercel) {
        // Serverless demo fallback: inline data URL for files <= 3MB
        const mime = file.type || "application/octet-stream";
        fileUrl =
          buffer.byteLength <= 3 * 1024 * 1024
            ? `data:${mime};base64,${buffer.toString("base64")}`
            : `https://drive.google.com/drive/folders/PrestoIllico_${clientId}`;
      } else {
        const filePath = path.join(uploadDir, storedFilename);
        await fs.writeFile(filePath, buffer);
        fileUrl = `/uploads/${clientId}/${storedFilename}`;
      }

      const finalType = detectFileType(file.name, requestedType);
      const asset = {
        id: generateId("ast"),
        name: file.name,
        fileType: finalType,
        driveFileId: null,
        fileUrl,
        clientId,
        createdAt: new Date().toISOString(),
      };

      db.assets.unshift(asset);
      createdAssets.push(asset);
    }

    writeDemoDb(db);

    return NextResponse.json({
      ok: true,
      count: createdAssets.length,
      assets: createdAssets,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Erreur lors de l'importation du fichier." },
      { status: 500 }
    );
  }
}

