import { api } from "@/lib/api";

type Json = Record<string, unknown>;

function bytes(v: string) {
  const b = v.replace(/-/g, "+").replace(/_/g, "/");
  const p = b + "=".repeat((4 - (b.length % 4)) % 4);
  return Uint8Array.from(atob(p), (c) => c.charCodeAt(0));
}

function text(v: ArrayBuffer | null) {
  if (!v) return undefined;
  let out = "";
  new Uint8Array(v).forEach((x) => (out += String.fromCharCode(x)));
  return btoa(out).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function ids(v: unknown) {
  const list = (v as { id: string }[] | undefined) ?? [];
  return list.map((c) => ({ ...c, id: bytes(c.id) }));
}

function head(token?: string): Record<string, string> {
  return token ? { "X-Challenge-Token": token } : {};
}

async function start(path: string, token?: string) {
  const d = await api<{ publicKey: Json }>(path, {
    method: "POST",
    body: "{}",
    headers: head(token),
  });
  return d.publicKey;
}

export async function makeKey(from: string, to: string, token?: string) {
  const o = await start(from, token);
  const user = o.user as Json;
  const options = {
    ...o,
    challenge: bytes(String(o.challenge)),
    user: { ...user, id: bytes(String(user.id)) },
    excludeCredentials: ids(o.excludeCredentials),
  } as unknown as PublicKeyCredentialCreationOptions;
  const c = (await navigator.credentials.create({
    publicKey: options,
  })) as PublicKeyCredential;
  const r = c.response as AuthenticatorAttestationResponse;
  return api(to, {
    method: "POST",
    headers: head(token),
    body: JSON.stringify({
      id: c.id,
      rawId: text(c.rawId),
      type: c.type,
      response: {
        clientDataJSON: text(r.clientDataJSON),
        attestationObject: text(r.attestationObject),
        transports: r.getTransports?.() ?? [],
      },
    }),
  });
}

export async function signInWithKey(token: string) {
  const o = await start("/auth/staff/key/begin", token);
  const options = {
    ...o,
    challenge: bytes(String(o.challenge)),
    allowCredentials: ids(o.allowCredentials),
  } as unknown as PublicKeyCredentialRequestOptions;
  const c = (await navigator.credentials.get({
    publicKey: options,
  })) as PublicKeyCredential;
  const r = c.response as AuthenticatorAssertionResponse;
  return api("/auth/staff/key/finish", {
    method: "POST",
    headers: head(token),
    body: JSON.stringify({
      id: c.id,
      rawId: text(c.rawId),
      type: c.type,
      response: {
        clientDataJSON: text(r.clientDataJSON),
        authenticatorData: text(r.authenticatorData),
        signature: text(r.signature),
        userHandle: text(r.userHandle),
      },
    }),
  });
}

export function firstKey(token: string) {
  return makeKey(
    "/auth/staff/key/setup/begin",
    "/auth/staff/key/setup/finish",
    token,
  );
}

export function backupKey() {
  return makeKey("/auth/keys/register/begin", "/auth/keys/register/finish");
}