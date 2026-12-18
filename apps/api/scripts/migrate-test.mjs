import { spawnSync } from "node:child_process";

const testUrl = process.env.TEST_DIRECT_URL;
if (!testUrl) {
  console.error("Defina TEST_DIRECT_URL no .env");
  process.exit(1);
}

const result = spawnSync(
  process.execPath,
  ["../../node_modules/prisma/build/index.js", "migrate", "deploy"],
  { stdio: "inherit", env: { ...process.env, DIRECT_URL: testUrl } },
);
process.exit(result.status ?? 1);
