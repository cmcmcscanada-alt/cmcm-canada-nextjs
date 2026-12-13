/**
 * Creates the first admin login (or resets its password if the email already exists).
 * Run it with:  npm run seed:admin
 * It reads ADMIN_EMAIL and ADMIN_PASSWORD from .env.local.
 */
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDb } from "../src/lib/db";
import { AdminUser } from "../src/lib/models/AdminUser";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local first.");
  if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters.");

  await connectDb();
  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await AdminUser.findOne({ email });
  if (existing) {
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log(`Updated the password for ${email}.`);
  } else {
    await AdminUser.create({ email, passwordHash, role: "owner" });
    console.log(`Created the admin login for ${email}.`);
  }
  console.log("You can now remove ADMIN_PASSWORD from .env.local.");
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
