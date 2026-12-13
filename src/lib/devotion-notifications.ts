import { connectDb } from "@/lib/db";
import { churchToday, localToUtc } from "@/lib/time";
import { Devotion } from "@/lib/models/Devotion";
import { DevotionNotificationSubscription } from "@/lib/models/DevotionNotificationSubscription";

type PushTicket = { status?: string; message?: string; details?: { error?: string } };

/** Send a device push to subscribers whose chosen local reminder time has passed today. */
export async function sendLateDevotionNotifications(date: string): Promise<void> {
  if (date !== churchToday()) return;
  await connectDb();
  if (!(await Devotion.exists({ date }))) return;

  const subscriptions = await DevotionNotificationSubscription.find({ lastNotifiedDate: { $ne: date } })
    .select({ token: 1, time: 1, timeZone: 1 })
    .lean();
  if (subscriptions.length === 0) {
    console.info(`[devotion push] No registered devices for ${date}.`);
    return;
  }
  const now = Date.now();
  const claimed: { id: string; token: string }[] = [];

  for (const subscription of subscriptions) {
    let dueAt: number;
    try {
      dueAt = localToUtc(`${date}T${subscription.time}`, subscription.timeZone).getTime();
    } catch {
      continue;
    }
    if (!Number.isFinite(dueAt) || dueAt > now) continue;

    // Claim each token/date before sending to avoid duplicate pushes from concurrent saves.
    const claim = await DevotionNotificationSubscription.updateOne(
      { _id: subscription._id, lastNotifiedDate: { $ne: date } },
      { $set: { lastNotifiedDate: date } },
    );
    if (claim.modifiedCount) claimed.push({ id: subscription._id.toString(), token: subscription.token });
  }

  const release = async (items: { id: string }[]) => {
    await Promise.all(items.map(({ id }) => DevotionNotificationSubscription.updateOne(
      { _id: id, lastNotifiedDate: date },
      { $unset: { lastNotifiedDate: 1 } },
    )));
  };

  if (claimed.length === 0) {
    console.info(`[devotion push] No reminders were due for ${date}; ${subscriptions.length} device(s) are registered.`);
    return;
  }

  for (let offset = 0; offset < claimed.length; offset += 100) {
    const batch = claimed.slice(offset, offset + 100);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json" };
      if (process.env.EXPO_ACCESS_TOKEN) headers.Authorization = `Bearer ${process.env.EXPO_ACCESS_TOKEN}`;
      const response = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers,
        body: JSON.stringify(batch.map(({ token }) => ({
          to: token,
          title: "Today's devotion is ready",
          body: "A new devotion has been posted. Take a few minutes with God's word today.",
          sound: "default",
          channelId: "devotion",
          priority: "high",
          data: { route: "/devotion", date },
        }))),
      });
      if (!response.ok) {
        const details = await response.text().catch(() => "");
        console.error(`[devotion push] Expo returned HTTP ${response.status}: ${details.slice(0, 500)}`);
        await release(batch);
        continue;
      }
      const payload = await response.json().catch(() => null) as { data?: PushTicket[]; errors?: { message?: string; code?: string }[] } | null;
      const tickets = Array.isArray(payload?.data) ? payload.data : [];
      const failed = batch
        .map((subscription, index) => ({ subscription, ticket: tickets[index] }))
        .filter(({ ticket }) => ticket?.status !== "ok");
      if (payload?.errors?.length) console.error("[devotion push] Expo request errors:", payload.errors);
      if (tickets.length !== batch.length) {
        console.error(`[devotion push] Expo returned ${tickets.length} ticket(s) for ${batch.length} notification(s).`);
        await release(batch);
      } else if (failed.length) {
        console.error("[devotion push] Expo rejected notification(s):", failed.map(({ ticket }) => ({ message: ticket?.message, error: ticket?.details?.error })));
        const invalidTokens = failed
          .filter(({ ticket }) => ticket?.details?.error === "DeviceNotRegistered")
          .map(({ subscription }) => subscription.token);
        if (invalidTokens.length) {
          await DevotionNotificationSubscription.deleteMany({ token: { $in: invalidTokens } });
        }
        const retryable = failed.filter(({ subscription }) => !invalidTokens.includes(subscription.token)).map(({ subscription }) => subscription);
        await release(retryable);
      } else {
        console.info(`[devotion push] Expo accepted ${batch.length} notification(s) for ${date}.`);
      }
    } catch (error) {
      console.error("[devotion push] Could not contact Expo:", error);
      await release(batch);
    }
  }
}
