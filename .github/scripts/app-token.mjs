import { sign } from "node:crypto";

const exitCodes = { success: 0, failure: 1 };

const requiredVariables = [
  "GITHUB_REPOSITORY",
  "GITHUB_OUTPUT",
  "STACK_MERGER_APP_ID",
  "STACK_MERGER_PRIVATE_KEY",
];

const defaultApiUrl = "https://api.github.com";

const apiVersion = "2022-11-28";

const requestTimeoutMilliseconds = 30_000;

const noContent = 204;

// What the merge job needs, so the token is narrower than the app itself.
const tokenPermissions = {
  administration: "read",
  checks: "read",
  contents: "write",
  pull_requests: "write",
  statuses: "read",
};

// GitHub refuses app JWTs issued in the future or valid for over ten minutes,
// so each one is backdated against runner clock drift and kept under that.
const jwtTiming = { backdateSeconds: 60, lifetimeSeconds: 540 };

// Mints an installation token for the stack-merger app, scoped to this
// repository and the merge job's permissions, masks it, and hands it to later steps as the `token` output.
export async function runMintAppToken({ variables, fetch, clock, output }) {
  const missing = requiredVariables.filter((name) => !variables[name]);

  if (missing.length > 0) {
    output.error(`${missing.join(", ")} not set.`);

    return exitCodes.failure;
  }

  const token = await installationTokenOf({ variables, fetch, clock });

  output.log(`::add-mask::${token}`);
  output.appendFile(variables.GITHUB_OUTPUT, `token=${token}\n`);

  return exitCodes.success;
}

async function installationTokenOf({ variables, fetch, clock }) {
  const repository = variables.GITHUB_REPOSITORY;
  const [, name] = repository.split("/");
  const credential = appJwtOf(variables, clock());
  const api = apiFor({ variables, fetch, credential });
  const installation = await api("GET", `/repos/${repository}/installation`);
  const minted = await api(
    "POST",
    `/app/installations/${installation.id}/access_tokens`,
    { repositories: [name], permissions: tokenPermissions },
  );
  const overreach = overreachOf(minted, name);

  if (overreach !== undefined) {
    const tokenApi = apiFor({ variables, fetch, credential: minted.token });

    await tokenApi("DELETE", "/installation/token");

    throw new Error(`GitHub minted a token ${overreach}; it was revoked.`);
  }

  return minted.token;
}

// GitHub reports the scope it actually granted, so a token that reaches
// beyond this repository or the requested permissions is never handed on.
// Undefined when the token stays within both.
function overreachOf(minted, name) {
  return repositoryOverreachOf(minted, name) ?? permissionOverreachOf(minted);
}

function repositoryOverreachOf({ repositories = [] }, name) {
  const toName = (repository) => repository.name;
  const names = repositories.map(toName);

  return names.length === 1 && names[0] === name
    ? undefined
    : `for ${names.join(", ") || "every repository"}`;
}

function permissionOverreachOf({ permissions = {} }) {
  return Object.entries(permissions).every(isRequested)
    ? undefined
    : `with permissions ${JSON.stringify(permissions)}`;
}

// Every token carries metadata read, requested or not.
function isRequested([permission, level]) {
  return (
    tokenPermissions[permission] === level ||
    (permission === "metadata" && level === "read")
  );
}

function appJwtOf(variables, nowMilliseconds) {
  const issuedAt =
    Math.floor(nowMilliseconds / 1000) - jwtTiming.backdateSeconds;
  const header = base64UrlJsonOf({ alg: "RS256", typ: "JWT" });
  const claims = base64UrlJsonOf({
    iat: issuedAt,
    exp: issuedAt + jwtTiming.lifetimeSeconds,
    iss: variables.STACK_MERGER_APP_ID,
  });
  const signature = sign(
    "sha256",
    Buffer.from(`${header}.${claims}`),
    variables.STACK_MERGER_PRIVATE_KEY,
  );

  return `${header}.${claims}.${signature.toString("base64url")}`;
}

function base64UrlJsonOf(value) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

// `credential` is the app JWT, or an installation token acting on itself.
function apiFor({ variables, fetch, credential }) {
  const baseUrl = variables.GITHUB_API_URL ?? defaultApiUrl;

  return async (method, path, body) => {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: headersFor(credential),
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(requestTimeoutMilliseconds),
    });

    if (!response.ok) {
      const detail = await response.text();

      throw new Error(`${method} ${path}: HTTP ${response.status} ${detail}`);
    }

    return response.status === noContent ? undefined : response.json();
  };
}

function headersFor(credential) {
  return {
    accept: "application/vnd.github+json",
    authorization: `Bearer ${credential}`,
    "content-type": "application/json",
    "x-github-api-version": apiVersion,
  };
}
