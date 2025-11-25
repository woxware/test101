import assert from "node:assert/strict";
import test, { after, before, describe } from "node:test";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { unstable_startWorker } from "wrangler";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = resolve(__dirname, "../..");

async function ensureSeedData() {
  const seed = spawnSync(
    "pnpm",
    ["run", "seed", "--", "--local"],
    { cwd: projectRoot, stdio: "inherit" },
  );

  if (seed.status !== 0) {
    throw new Error(`Seeding local D1 database failed with status ${seed.status}`);
  }
}

describe("Quotation API (worker)", () => {
  let worker;

  before(async () => {
    await ensureSeedData();
    worker = await unstable_startWorker({
      config: resolve(projectRoot, "wrangler.jsonc"),
      local: true,
      env: "test",
      experimental: {
        disableExperimentalWarning: true,
      },
    });
  });

  after(async () => {
    if (worker) {
      await worker.dispose();
    }
  });

  test("GET /health returns OK", async () => {
    const response = await worker.fetch("http://localhost/api/health");
    assert.equal(response.status, 200);
    const payload = await response.json();
    assert.equal(payload.success, true);
    assert.equal(payload.message, "OK");
  });
});

