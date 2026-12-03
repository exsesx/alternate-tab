import assert from "node:assert/strict";
import { generateKeyPairSync, verify } from "node:crypto";
import { test } from "node:test";
import { uploadToStore } from "../scripts/chrome-web-store.mjs";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const account = {
  type: "service_account",
  client_email: "test-publisher@test-project.iam.gserviceaccount.com",
  private_key: privateKey.export({ type: "pkcs8", format: "pem" }),
};
const env = {
  CWS_SERVICE_ACCOUNT_JSON: JSON.stringify(account),
  CWS_PUBLISHER_ID: "test-publisher",
  CWS_EXTENSION_ID: "test-item",
};

function fixture(responses) {
  const calls = [];

  return {
    calls,
    request: async (url, options) => {
      calls.push({ url, ...options, method: options.method || "GET" });

      const response = responses.shift();
      if (!response) throw new Error("Unexpected extra API call");

      return Response.json(response.body || response, { status: response.status || 200 });
    },
  };
}

const endpoint = call => call.url.split(":").at(-1);
const decode = part => JSON.parse(Buffer.from(part, "base64url").toString());

test("service account signs a scoped JWT and uses the exchanged access token", async () => {
  const mock = fixture([{ access_token: "test-token" }, { uploadState: "SUCCEEDED" }]);
  const startedAt = Math.floor(Date.now() / 1000);

  await uploadToStore({ archive: new Blob(["test"]), env, request: mock.request });

  const [tokenRequest, uploadRequest] = mock.calls;
  const [header, payload, signature] = tokenRequest.body.get("assertion").split(".");
  const claims = decode(payload);

  assert.equal(tokenRequest.url, "https://oauth2.googleapis.com/token");
  assert.equal(tokenRequest.body.get("grant_type"), "urn:ietf:params:oauth:grant-type:jwt-bearer");
  assert.deepEqual(decode(header), { alg: "RS256", typ: "JWT" });
  assert.equal(claims.iss, account.client_email);
  assert.equal(claims.aud, "https://oauth2.googleapis.com/token");
  assert.equal(claims.scope, "https://www.googleapis.com/auth/chromewebstore");
  assert.ok(claims.iat >= startedAt);
  assert.equal(claims.exp - claims.iat, 3600);
  assert.ok(verify("RSA-SHA256", Buffer.from(`${header}.${payload}`), publicKey, Buffer.from(signature, "base64url")));
  assert.equal(uploadRequest.headers.Authorization, "Bearer test-token");
});

test("store upload defaults to upload-only", async () => {
  const mock = fixture([{ access_token: "test-token" }, { uploadState: "SUCCEEDED" }]);

  await uploadToStore({ archive: new Blob(["test"]), env, request: mock.request });

  assert.deepEqual(mock.calls.slice(1).map(endpoint), ["upload"]);
});

test("publication waits for asynchronous upload success", async () => {
  for (const state of ["IN_PROGRESS", "UPLOAD_IN_PROGRESS"]) {
    const mock = fixture([
      { access_token: "test-token" },
      { uploadState: state },
      { lastAsyncUploadState: "SUCCEEDED" },
      { state: "PENDING_REVIEW" },
    ]);

    await uploadToStore({
      archive: new Blob(["test"]),
      env: { ...env, CWS_PUBLISH: "true" },
      request: mock.request,
      wait: async () => {},
    });

    assert.deepEqual(mock.calls.slice(1).map(call => [endpoint(call), call.method]), [
      ["upload", "POST"],
      ["fetchStatus", "GET"],
      ["publish", "POST"],
    ]);
  }
});

test("failed uploads never publish and errors never expose response bodies", async () => {
  for (const response of [
    { uploadState: "FAILED" },
    { status: 401, body: { secret: "private-response" } },
  ]) {
    const mock = fixture([{ access_token: "test-token" }, response]);

    await assert.rejects(
      uploadToStore({ archive: new Blob(["test"]), env: { ...env, CWS_PUBLISH: "true" }, request: mock.request }),
      error => !error.message.includes("private-response"),
    );

    assert.equal(mock.calls.length, 2);
  }
});

test("missing store credentials fail before making requests", async () => {
  for (const key of ["CWS_SERVICE_ACCOUNT_JSON", "CWS_PUBLISHER_ID", "CWS_EXTENSION_ID"]) {
    const mock = fixture([]);

    await assert.rejects(
      uploadToStore({ archive: new Blob(), env: { ...env, [key]: "" }, request: mock.request }),
      error => error.message.includes(`Missing ${key}`),
    );

    assert.equal(mock.calls.length, 0);
  }
});

test("invalid service account credentials fail without exposing their contents", async () => {
  for (const value of [
    "private-credential-content",
    "null",
    JSON.stringify({ ...account, type: "authorized_user" }),
    JSON.stringify({ ...account, client_email: "" }),
    JSON.stringify({ ...account, private_key: "private-credential-content" }),
  ]) {
    const mock = fixture([]);

    await assert.rejects(
      uploadToStore({ archive: new Blob(), env: { ...env, CWS_SERVICE_ACCOUNT_JSON: value }, request: mock.request }),
      error =>
        error.message.includes("CWS_SERVICE_ACCOUNT_JSON must contain") &&
        !error.message.includes("private-credential-content") &&
        !error.message.includes(account.private_key),
    );

    assert.equal(mock.calls.length, 0);
  }
});

test("authentication failures stop before uploading or publishing", async () => {
  for (const response of [
    { status: 401, body: { error: "private-response" } },
    { body: { token_type: "Bearer" } },
  ]) {
    const mock = fixture([response]);

    await assert.rejects(
      uploadToStore({ archive: new Blob(), env: { ...env, CWS_PUBLISH: "true" }, request: mock.request }),
      error => !error.message.includes("private-response"),
    );

    assert.equal(mock.calls.length, 1);
  }
});