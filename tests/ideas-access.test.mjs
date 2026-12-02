import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes, scryptSync } from "node:crypto";
import { SESSION_SECONDS, safeStudioPath, sameStudioOrigin, studioSession, validStudioPassword, validStudioSession } from "../lib/ideas/access.ts";

const secret = randomBytes(32).toString("hex");
const salt = randomBytes(16).toString("hex");
const password = randomBytes(10).toString("hex");
const hash = `scrypt:${salt}:${scryptSync(password, salt, 64).toString("hex")}`;

test("studio checks the server password hash without accepting malformed configuration", async () => {
  assert.equal(await validStudioPassword(password, hash), true);
  assert.equal(await validStudioPassword("incorrect", hash), false);
  assert.equal(await validStudioPassword(password, ""), false);
  assert.equal(await validStudioPassword(password, "scrypt:bad:bad"), false);
});

test("studio sessions expire, reject tampering and are revoked when configuration changes", () => {
  const now = 1_800_000_000_000;
  const token = studioSession(secret, hash, now);
  assert.equal(validStudioSession(token, secret, hash, now), true);
  assert.equal(validStudioSession(token, secret, hash, now + SESSION_SECONDS * 1000), false);
  assert.equal(validStudioSession(token + "x", secret, hash, now), false);
  assert.equal(validStudioSession(token + ".extra", secret, hash, now), false);
  assert.equal(validStudioSession(token, secret, "changed-hash", now), false);
  assert.equal(validStudioSession(token, secret + "changed", hash, now), false);
  assert.equal(validStudioSession(undefined, secret, hash, now), false);
  assert.equal(validStudioSession(token, "", hash, now), false);
});

test("studio return paths stay inside the protected collection", () => {
  for (const value of ["https://example.com", "//example.com", "/ideas/login", "/ideas/../en", "/ideas?next=bad", "/ideas/%2fexample", undefined]) assert.equal(safeStudioPath(value), "/ideas");
  assert.equal(safeStudioPath("/ideas/example-concept"), "/ideas/example-concept");
});

test("studio forms require their own origin", () => {
  assert.equal(sameStudioOrigin("https://example.com", "example.com"), true);
  assert.equal(sameStudioOrigin("http://localhost:3000", "localhost:3000"), true);
  assert.equal(sameStudioOrigin("https://other.example", "example.com"), false);
  assert.equal(sameStudioOrigin(null, "example.com"), false);
  assert.equal(sameStudioOrigin("null", "example.com"), false);
});
