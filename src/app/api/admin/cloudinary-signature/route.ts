import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { AdminUser } from "@/lib/models/AdminUser";
import { cloudinaryConfig, cloudinarySignature } from "@/lib/cloudinary";

export const runtime = "nodejs";

export async function POST() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Sign in as an admin to upload images." }, { status: 401 });

    await connectDb();
    if (!(await AdminUser.exists({ _id: session.id }))) {
      return NextResponse.json({ error: "Sign in as an admin to upload images." }, { status: 401 });
    }

    const config = cloudinaryConfig();
    const timestamp = Math.floor(Date.now() / 1000);
    const publicId = `cmcm_program_${randomUUID().replaceAll("-", "")}`;
    const folderParameter = config.folderMode === "dynamic" ? "asset_folder" : "folder";
    const signedParameters = {
      [folderParameter]: config.folder,
      overwrite: "false",
      public_id: publicId,
      timestamp: String(timestamp),
    };

    return NextResponse.json({
      apiKey: config.apiKey,
      cloudName: config.cloudName,
      folder: config.folder,
      folderParameter,
      overwrite: false,
      publicId,
      signature: cloudinarySignature(signedParameters, config.apiSecret),
      timestamp,
    });
  } catch (error) {
    console.error("Could not prepare a Cloudinary upload:", error);
    return NextResponse.json({ error: "Image uploads are not configured yet. Check the Cloudinary settings on the server." }, { status: 503 });
  }
}
