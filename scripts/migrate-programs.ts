/**
 * One-time database update: the collection that held the events is now called "programs".
 * Run it ONCE, after putting the new version in place and before using the admin:
 *     npm run migrate:programs
 * It renames the old collection ("popupevents") to "programs", keeping all your data. It is safe to
 * run twice: if there is nothing to move it says so and stops.
 */
import mongoose from "mongoose";
import { connectDb } from "../src/lib/db";

async function main() {
  const conn = await connectDb();
  const db = conn.connection.db!;
  const names = (await db.listCollections().toArray()).map((c) => c.name);
  const hasOld = names.includes("popupevents");
  const hasNew = names.includes("programs");

  if (!hasOld) {
    console.log("Nothing to move: there is no old collection. You're up to date.");
  } else if (!hasNew) {
    await db.collection("popupevents").rename("programs");
    console.log("Done: the old collection was renamed to \"programs\". All your data is kept.");
  } else {
    // Both exist (the new version created entries before this ran): copy over the ones that are
    // missing, then keep the old collection under a backup name instead of deleting anything.
    const old = await db.collection("popupevents").find().toArray();
    let copied = 0;
    for (const doc of old) {
      if (!(await db.collection("programs").findOne({ _id: doc._id }))) {
        await db.collection("programs").insertOne(doc);
        copied++;
      }
    }
    await db.collection("popupevents").rename("popupevents_backup");
    console.log(`Done: copied ${copied} entries into "programs". The old collection was kept as "popupevents_backup"; delete it once you've checked everything.`);
  }
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
