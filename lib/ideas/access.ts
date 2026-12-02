import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

export const STUDIO_COOKIE = "sns_ideas_studio";
export const SESSION_SECONDS = 7 * 24 * 60 * 60;

function equal(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function signature(payload: string, secret: string, passwordHash: string) {
  return createHmac("sha256", secret).update(`ideas:session:v1:${passwordHash}:${payload}`).digest("base64url");
}

export function studioSession(secret: string, passwordHash: string, now = Date.now()) {
  if (secret.length < 32 || !passwordHash) throw new Error("Studio access is not configured.");
  const payload = Buffer.from(JSON.stringify({ exp: now + SESSION_SECONDS * 1000, nonce: randomBytes(16).toString("hex") })).toString("base64url");
  return `${payload}.${signature(payload, secret, passwordHash)}`;
}

export function validStudioSession(value: string | undefined, secret: string, passwordHash: string, now = Date.now()) {
  if (!value || value.length > 512 || secret.length < 32 || !passwordHash) return false;
  const parts = value.split(".");
  if (parts.length !== 2 || !equal(parts[1], signature(parts[0], secret, passwordHash))) return false;
  try {
    const data = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    return typeof data.exp === "number" && data.exp > now && data.exp <= now + SESSION_SECONDS * 1000 && typeof data.nonce === "string";
  } catch { return false; }
}

export async function validStudioPassword(value: string, stored: string) {
  const [version, salt, hash] = stored.split(":");
  if (version !== "scrypt" || !/^[a-f0-9]{32}$/.test(salt ?? "") || !/^[a-f0-9]{128}$/.test(hash ?? "") || value.length > 128) return false;
  const result = await new Promise<Buffer>((resolve, reject) => {
    scrypt(value, salt, 64, (error, derived) => error ? reject(error) : resolve(derived));
  });
  return equal(result.toString("hex"), hash);
}

export function safeStudioPath(value: unknown): string {
  return typeof value === "string" && /^\/ideas(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/.test(value) && value !== "/ideas/login"
    ? value : "/ideas";
}

export function sameStudioOrigin(origin: string | null, host: string | null) {
  try {
    const url = new URL(origin ?? "");
    return ["http:", "https:"].includes(url.protocol) && url.host === host;
  } catch { return false; }
}
