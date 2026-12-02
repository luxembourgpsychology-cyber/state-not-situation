import "server-only";
import { createDecipheriv, createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import sealed from "@/content/ideas.enc.json";
import { STUDIO_COOKIE, safeStudioPath, validStudioSession } from "./access";
import type { Idea } from "./types";

export async function hasStudioAccess() {
  const jar = await cookies();
  return validStudioSession(jar.get(STUDIO_COOKIE)?.value, process.env.IDEAS_STUDIO_SECRET ?? "", process.env.IDEAS_STUDIO_PASSWORD_HASH ?? "");
}

export async function requireStudio(path = "/ideas"): Promise<Idea[]> {
  if (!(await hasStudioAccess())) redirect(`/ideas/login?next=${encodeURIComponent(safeStudioPath(path))}`);
  // The repository is public. Working concepts are encrypted at rest and are
  // decrypted only on the server after checking the visitor's session.
  const key = createHmac("sha256", process.env.IDEAS_STUDIO_SECRET!).update("ideas:content:v1").digest();
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(sealed.iv, "base64"));
  decipher.setAuthTag(Buffer.from(sealed.tag, "base64"));
  const clear = Buffer.concat([decipher.update(Buffer.from(sealed.data, "base64")), decipher.final()]);
  return JSON.parse(clear.toString("utf8")) as Idea[];
}
