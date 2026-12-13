import { createHash } from "node:crypto";

type CloudinaryConfig = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  folder: string;
  folderMode: "dynamic" | "fixed";
};

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing ${name}. Add it to the admin server environment.`);
  return value;
}

export function cloudinaryConfig(): CloudinaryConfig {
  const folderMode = process.env.CLOUDINARY_FOLDER_MODE?.trim() || "dynamic";
  if (folderMode !== "dynamic" && folderMode !== "fixed") {
    throw new Error("CLOUDINARY_FOLDER_MODE must be dynamic or fixed.");
  }
  return {
    cloudName: required("CLOUDINARY_CLOUD_NAME"),
    apiKey: required("CLOUDINARY_API_KEY"),
    apiSecret: required("CLOUDINARY_API_SECRET"),
    folder: process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() || "CMCM",
    folderMode,
  };
}

export function cloudinarySignature(parameters: Record<string, string>, apiSecret: string): string {
  const toSign = Object.entries(parameters)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  return createHash("sha1").update(`${toSign}${apiSecret}`).digest("hex");
}
