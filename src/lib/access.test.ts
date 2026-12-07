import { describe, expect, it } from "vitest";
import { accessGate } from "./access";
import type { CrewConfig } from "./config";

const sample: CrewConfig = { base: "http://x", token: null, real: false };
const real = { ...sample, real: true };
const env = { ACCESS_TEAM_DOMAIN: "team.cloudflareaccess.com", ACCESS_AUD: "aud123" };
const ok = async () => true;
const bad = async () => false;

describe("the Team view only shows real members to someone signed in through Cloudflare Access", () => {
  it("lets sample data through without a sign-in", async () => {
    expect(await accessGate(sample, null, {}, bad)).toEqual({ ok: true });
  });

  it("locks real data when Access isn't set up", async () => {
    const r = await accessGate(real, "token", {}, ok);
    expect(r.ok).toBe(false);
  });

  it("locks real data without a sign-in, or with one that doesn't verify", async () => {
    expect((await accessGate(real, null, env, ok)).ok).toBe(false);
    expect((await accessGate(real, "forged", env, bad)).ok).toBe(false);
  });

  it("opens real data for a verified sign-in", async () => {
    expect(await accessGate(real, "good", env, ok)).toEqual({ ok: true });
  });
});
