/**
 * Settings read from environment variables (.env.local on your computer, the hosting
 * dashboard when deployed). Each one is checked when first used, with a clear message.
 */
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}. See .env.example.`);
  return value;
}

export const env = {
  get mongodbUri() {
    return required("MONGODB_URI");
  },
  get authSecret() {
    const secret = required("AUTH_SECRET");
    if (secret.length < 32) throw new Error("AUTH_SECRET must be at least 32 characters.");
    return secret;
  },
  get timezone() {
    return process.env.CHURCH_TIMEZONE || "America/Toronto";
  },
};
