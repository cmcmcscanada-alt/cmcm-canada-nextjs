# CMCM Admin

The admin panel **and** the server for the CMCM church app, in one Next.js project.

- **Admin panel** (`/admin`): post the daily devotion (with "Paste from Word"), manage programs (one-time and repeating services), read prayer requests.
- **Shared details** (`/admin/resources`): save reusable locations and streaming link sets, then attach them to multiple programs so edits carry through everywhere they are used.
- **API for the mobile app** (`/api/...`): the endpoints the app already calls.
- **Database**: MongoDB (Atlas free tier works).

## 1. Set up the database (once)

1. Create a free account at https://www.mongodb.com/cloud/atlas and create a **free cluster**.
2. **Database Access** > add a user with a password.
3. **Network Access** > add `0.0.0.0/0` (allow from anywhere). This is needed because hosting platforms such as Vercel have no fixed IP. The database user's password is what protects it, so make it long.
4. **Database** > **Connect** > **Drivers** > copy the connection string. Put the database name before the `?`:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/cmcm?retryWrites=true&w=majority`

## 2. Run it on your computer

```bash
npm install
copy .env.example .env.local      # Windows (on Mac/Linux: cp)
```

Open `.env.local` and fill in `MONGODB_URI`, `AUTH_SECRET`, and the `ADMIN_EMAIL` and `ADMIN_PASSWORD` lines (the file explains each one). Then:

```bash
npm run seed:admin     # creates your admin login
npm run dev            # http://localhost:3000
```

Sign in with the email and password you put in `.env.local`. After the seed has run you can delete `ADMIN_PASSWORD` from the file.

### Updating from the version that said "events"

The events are now called **programs** everywhere, including the database. After putting the new version in place, run this **once** so your existing entries move across:

```bash
npm run migrate:programs
```

The app now calls `/api/programs` instead of `/api/events`, so update the app too.

## 3. Connect the mobile app

In the app project, set the server address and restart Expo with a cleared cache:

```
EXPO_PUBLIC_API_URL=https://your-admin-site.vercel.app
npx expo start --dev-client -c
```

### Program image uploads

Admins can upload an image from the program form. The browser uploads it directly to Cloudinary using a short-lived signature from the authenticated admin server; `CLOUDINARY_API_SECRET` never leaves the server. MongoDB stores the Cloudinary delivery URL and public ID. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `.env.local` and in the hosting environment (for example Vercel). Uploads go to the existing `CMCM` folder by default; `CLOUDINARY_UPLOAD_FOLDER` can override it. `CLOUDINARY_FOLDER_MODE` defaults to `dynamic`; set it to `fixed` only for a legacy fixed-folder Cloudinary product environment.

While testing on a phone, use your computer's network address instead (for example `http://192.168.1.20:3000`) and start the admin with `npm run dev -- -H 0.0.0.0`. Android blocks plain `http://` addresses in release builds, so use the deployed `https://` address for those.

## 4. Deploy (when you're ready)

Vercel is the easiest home for a Next.js project: import the project, add the same environment variables (`MONGODB_URI`, `AUTH_SECRET`, `CHURCH_TIMEZONE`; leave `ADMIN_*` out), and deploy. Run `npm run seed:admin` once from your computer against the same database.

### Program notifications

Program reminders and scheduled start alerts are scheduled locally by the app from the published program list. Users can enable them in Settings. Open the app periodically so newly added or changed programs are picked up by the phone's notification schedule.

Add a free uptime monitor (UptimeRobot, Better Stack...) that calls `https://your-site/api/health` every few minutes. It emails you if something breaks, and the regular database contact keeps the free Atlas cluster from being paused for inactivity.

## What the app endpoints do

| Endpoint | Purpose |
| --- | --- |
| `GET /api/devotions/today` | Today's devotion (church time). If today's isn't posted yet, the latest earlier one. |
| `GET /api/devotions?date=YYYY-MM-DD` | A past day's devotion ("Previous day"). Future days are never returned. |
| `GET /api/programs` | Every program, as plain dated programs: one-time programs, plus the repeating services worked out for the next 45 days. |
| `POST /api/prayer-requests` | The prayer form. Limited to 5 per phone per 10 minutes. |
| `GET /api/bible?ref=Psalm 103:1-6` | The passage text (KJV by default) for the devotion's "Basic text", from the free bible-api.com service. Every passage is saved in our database after the first time, so the free service is rarely asked. |
| `GET /api/health` | Server and database check. |

## Notes

- **Login log** (`/admin/logins`): every sign-in attempt, successful or not, with the time, email, device and approximate city/region derived from the request IP. Entries delete themselves after 90 days. The dashboard warns when there were failed attempts in the last 24 hours.
- **Time zones:** a program can be fixed to another time zone (for example Nigeria time). It then keeps that local time all year, so in Toronto it moves by an hour when the clocks change.
- **Skipping a date:** edit a repeating program and add the date under "Skip these dates".

- `cacheComponents` is switched off in `next.config.ts` (the scaffold turns it on). This is an all-dynamic admin, so the simpler mode is used.
- Times typed in the program form are **church time** (`CHURCH_TIMEZONE`); the app shows them in each person's own time.
- Login attempts and prayer submissions are rate-limited in server memory: good against casual spam, not a full defence.
