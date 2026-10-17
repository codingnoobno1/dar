import { createHash, timingSafeEqual } from "node:crypto";

export const DEMO_PASSWORD = "demo1234";
export const DEMO_OTP = "248103";

export function hashPassword(password: string) {
  return createHash("sha256").update(`dar-demo-v1:${password}`).digest("hex");
}

export function passwordMatches(password: string, hash: string) {
  const next = hashPassword(password);
  const left = Buffer.from(next);
  const right = Buffer.from(hash);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}
