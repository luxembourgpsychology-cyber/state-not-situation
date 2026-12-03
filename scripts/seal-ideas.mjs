// Keep the input JSON outside this public repository. Never pass the key on
// the command line. Supply IDEAS_STUDIO_SECRET through the environment.
import { createCipheriv, createHmac, randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const secret = process.env.IDEAS_STUDIO_SECRET;
if (!secret || secret.length < 32) throw new Error("Set IDEAS_STUDIO_SECRET before sealing the collection.");
if (!process.argv[2]) throw new Error("Pass the path to the private input JSON.");
const input = await readFile(process.argv[2], "utf8");
const ideas = JSON.parse(input);
if (!Array.isArray(ideas) || ideas.length < 1 || ideas.length > 24) throw new Error("Expected a bounded collection of working concepts.");
if (new Set(ideas.map(idea => idea.slug)).size !== ideas.length || ideas.some(idea => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(idea.slug))) throw new Error("Concept slugs must be unique and valid.");
const key = createHmac("sha256", secret).update("ideas:content:v1").digest();
const iv = randomBytes(12);
const cipher = createCipheriv("aes-256-gcm", key, iv);
const data = Buffer.concat([cipher.update(input, "utf8"), cipher.final()]);
await writeFile(new URL("../content/ideas.enc.json", import.meta.url), JSON.stringify({ version: 1, iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), data: data.toString("base64") }) + "\n");
console.log(`Sealed ${ideas.length} working concepts for server-side access.`);
