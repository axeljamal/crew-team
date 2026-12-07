// Real members' data is only fetched for someone Cloudflare Access let through. Access signs every request it
// passes on (the Cf-Access-Jwt-Assertion header); checking that signature here keeps the data locked even if the
// Access application is ever misconfigured or removed. Sample data needs no sign-in.
import { createRemoteJWKSet, jwtVerify } from "jose";
import type { CrewConfig } from "./config";

export type AccessEnv = { ACCESS_TEAM_DOMAIN?: string; ACCESS_AUD?: string };
export type Gate = { ok: true } | { ok: false; reason: string };
type Verify = (token: string, env: Required<AccessEnv>) => Promise<boolean>;

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

/** checks an Access token against the team's published keys and the application's audience tag */
export const verifyAccess: Verify = async (token, env) => {
  jwks ??= createRemoteJWKSet(new URL(`https://${env.ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`));
  try {
    await jwtVerify(token, jwks, { issuer: `https://${env.ACCESS_TEAM_DOMAIN}`, audience: env.ACCESS_AUD });
    return true;
  } catch {
    return false;
  }
};

export async function accessGate(config: CrewConfig, token: string | null, env: AccessEnv, verify: Verify = verifyAccess): Promise<Gate> {
  if (!config.real) return { ok: true };
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return { ok: false, reason: "Real data stays locked until Cloudflare Access is set up for this site." };
  if (!token) return { ok: false, reason: "Sign in through Cloudflare Access to see real members." };
  return (await verify(token, { ACCESS_TEAM_DOMAIN: env.ACCESS_TEAM_DOMAIN, ACCESS_AUD: env.ACCESS_AUD }))
    ? { ok: true }
    : { ok: false, reason: "That sign-in couldn't be checked. Sign in through Cloudflare Access again." };
}
