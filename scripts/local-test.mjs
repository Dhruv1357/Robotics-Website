/**
 * Starts an explicitly isolated, loopback-only development test instance.
 * Does not read, copy or modify .env.local or connect to Neon.
 */
import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dockerContext = "desktop-linux";
const image = "postgres@sha256:78481659c47e862334611ccdaf7c369c986b3046da9857112f3b309114a65fb4";
const container = "robotics-lab-local-test-db";
const volume = "robotics-lab-local-test-pgdata";
const label = "org.roboticslab.purpose";
const labelValue = "isolated-local-test";
const dbPort = 55439;
const appPort = 3417;
const dbName = "robotics_lab_test";
const dbUser = "robotics_test";
const domain = "robotics.test";
const settings = resolve(root, ".env.local-test.local");
const tsconfig = resolve(root, "tsconfig.local-test.json");

const dockerArgs = (...args) => ["--context", dockerContext, ...args];
const run = (command, args, env = process.env, capture = false) => {
  const result = spawnSync(command, args, {
    cwd: root, env, encoding: "utf8", stdio: capture ? ["ignore", "pipe", "pipe"] : "inherit",
  });
  if (result.status !== 0) throw new Error(`${command} ${args[0]} failed (exit ${result.status ?? "unknown"})`);
  return result.stdout?.trim() ?? "";
};
const tryDocker = (...args) => spawnSync("docker", dockerArgs(...args), { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const docker = (...args) => run("docker", dockerArgs(...args), process.env, true);

function ensureDocker() {
  if (tryDocker("info", "--format", "{{.ServerVersion}}").status !== 0) {
    run("docker", ["desktop", "start", "--timeout", "120"]);
  }
  docker("info", "--format", "{{.ServerVersion}}");
}

function ownedContainer() {
  const result = tryDocker("container", "inspect", container, "--format",
    '{{index .Config.Labels "org.roboticslab.purpose"}} {{(index (index .HostConfig.PortBindings "5432/tcp") 0).HostIp}} {{(index (index .HostConfig.PortBindings "5432/tcp") 0).HostPort}} {{.State.Running}}');
  if (result.status !== 0) {
    const exists = docker("container", "ls", "-a", "--filter", `name=^${container}$`, "--format", "{{.Names}}");
    if (exists) throw new Error("Existing container could not be verified. Refusing to change it.");
    return null;
  }
  const [owner, ip, port, running] = result.stdout.trim().split(" ");
  if (owner !== labelValue || ip !== "127.0.0.1" || port !== String(dbPort)) {
    throw new Error("Refusing to use an unverified or non-loopback database container.");
  }
  return { running: running === "true" };
}

function localSettings() {
  if (!existsSync(settings)) {
    // A new secret must never be used with an existing volume/container.
    if (ownedContainer() || tryDocker("volume", "inspect", volume).status === 0) {
      throw new Error("Local test configuration is missing but a test database already exists. Restore the local configuration before restarting.");
    }
    writeFileSync(settings,
      `ROBOTICS_TEST_DB_PASSWORD=${randomBytes(32).toString("hex")}\nROBOTICS_TEST_SESSION_SECRET=${randomBytes(32).toString("hex")}\n`,
      { flag: "wx", mode: 0o600 });
  }
  chmodSync(settings, 0o600);
  const config = parseEnv(readFileSync(settings, "utf8"));
  if (!/^[a-f0-9]{64}$/.test(config.ROBOTICS_TEST_DB_PASSWORD ?? "") ||
      !/^[a-f0-9]{64}$/.test(config.ROBOTICS_TEST_SESSION_SECRET ?? "")) {
    throw new Error("Invalid dedicated local test secrets; refusing to start.");
  }
  return config;
}

function ensureDatabase(config) {
  const existing = ownedContainer();
  if (!existing) {
    const found = tryDocker("volume", "inspect", volume, "--format", '{{index .Labels "org.roboticslab.purpose"}}');
    if (found.status === 0 && found.stdout.trim() !== labelValue) {
      throw new Error("Refusing to reuse an unrelated Docker volume.");
    }
    if (found.status !== 0) docker("volume", "create", "--label", `${label}=${labelValue}`, volume);
    // The official Postgres 18 image uses a volume mounted above its version-specific PGDATA.
    run("docker", dockerArgs("run", "-d", "--name", container, "--label", `${label}=${labelValue}`,
      "--publish", `127.0.0.1:${dbPort}:5432`, "--volume", `${volume}:/var/lib/postgresql`,
      "-e", "POSTGRES_USER", "-e", "POSTGRES_PASSWORD", "-e", "POSTGRES_DB", image),
      { ...process.env, POSTGRES_USER: dbUser, POSTGRES_PASSWORD: config.ROBOTICS_TEST_DB_PASSWORD, POSTGRES_DB: dbName });
  } else if (!existing.running) {
    docker("start", container);
  }
  if (!ownedContainer()?.running) throw new Error("Verified local database container is not running.");
}

async function waitForDatabase() {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (tryDocker("exec", container, "pg_isready", "-U", dbUser, "-d", dbName).status === 0) return;
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  throw new Error("Local PostgreSQL did not become ready.");
}

function appEnv(config) {
  const url = `postgresql://${dbUser}:${config.ROBOTICS_TEST_DB_PASSWORD}@127.0.0.1:${dbPort}/${dbName}?schema=public`;
  // Every database and auth setting is explicitly overridden, even if .env.local or the shell contains college values.
  return {
    ...process.env, NODE_ENV: "development", VERCEL_ENV: "development",
    ROBOTICS_LOCAL_TEST: "true", ENABLE_DEV_AUTH: "true", NEXT_TELEMETRY_DISABLED: "1",
    DATABASE_URL: url, DATABASE_URL_UNPOOLED: url,
    SESSION_SECRET: config.ROBOTICS_TEST_SESSION_SECRET,
    ALLOWED_EMAIL_DOMAINS: domain, NEXT_PUBLIC_APP_NAME: "Robotics Lab · Local Test",
    APP_BASE_URL: `http://127.0.0.1:${appPort}`,
    OIDC_ISSUER: "", OIDC_CLIENT_ID: "", OIDC_CLIENT_SECRET: "", OIDC_REDIRECT_URI: "", OIDC_SCOPES: "",
  };
}

async function start() {
  ensureDocker();
  const config = localSettings();
  ensureDatabase(config);
  await waitForDatabase();
  const env = appEnv(config);
  run(process.execPath, ["node_modules/prisma/build/index.js", "migrate", "deploy"], env);
  run(process.execPath, ["--import", "tsx", "scripts/seed-local-test.ts"], env);
  // Separate Next build artifacts from the regular dev server. Next may update this ignored test-only config.
  if (!existsSync(tsconfig)) {
    writeFileSync(tsconfig, JSON.stringify({
      extends: "./tsconfig.json",
      include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next-local-test/types/**/*.ts"],
      exclude: ["node_modules", "functions", ".next"],
    }, null, 2) + "\n", { flag: "wx" });
  }
  console.log(`\nIsolated local testing: http://127.0.0.1:${appPort}/login\nEmails: admin@${domain}, coordinator@${domain}, member@${domain}\nDevelopment-only sign-in. No passwords or college credentials are needed.\n`);
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1", "--port", String(appPort)], { cwd: root, env, stdio: "inherit" });
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
  child.on("exit", (code, signal) => process.exit(code ?? (signal ? 0 : 1)));
}

const command = process.argv[2];
try {
  if (command === "start") await start();
  else if (command === "check-phase3") {
    ensureDocker();
    const config = localSettings();
    if (!ownedContainer()?.running) throw new Error("Start the isolated test app before running Phase 3 checks.");
    await waitForDatabase();
    run(process.execPath, ["--import", "tsx", "scripts/test-local-phase3.ts"], appEnv(config));
  }
  else if (command === "seed-demo") {
    ensureDocker();
    const config = localSettings();
    ensureDatabase(config);
    await waitForDatabase();
    const env = appEnv(config);
    run(process.execPath, ["node_modules/prisma/build/index.js", "migrate", "deploy"], env);
    run(process.execPath, ["--import", "tsx", "scripts/seed-local-test.ts"], env);
    run(process.execPath, ["--import", "tsx", "scripts/seed-local-demo.ts"], env);
  }
  else if (command === "stop-db") {
    ensureDocker();
    if (ownedContainer()?.running) docker("stop", container);
    console.log("Local test database stopped; its test data is preserved.");
  } else throw new Error("Usage: npm run dev:test, npm run dev:test:seed-demo, npm run dev:test:check-phase3, or npm run dev:test:stop-db");
} catch (error) {
  console.error(error instanceof Error ? error.message : "Local test startup failed.");
  process.exitCode = 1;
}
