import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";

const root = process.cwd();
const config = resolve(root, "workers/planB/wrangler.integration.jsonc");
const schema = resolve(root, "workers/planB/schema.sql");
const persist = resolve(root, "workers/planB/.soft-delete-state-" + process.pid);
const origin = "http://127.0.0.1:8788";
const base = origin;
const port = "8788";
const adminPassword = "local-soft-delete-check-only";
const ip = "127.0.0.1";
const wrangler = ["--yes", "wrangler@4.176.1"];
const npxCli = resolve(dirname(process.execPath), "node_modules/npm/bin/npx-cli.js");
const spawnOptions = {
  cwd: root,
  stdio: ["ignore", "pipe", "pipe"],
  env: { ...process.env, NO_COLOR: "1" }
};

function spawnWrangler(commandArgs) {
  if (!existsSync(npxCli)) {
    throw new Error("npm npx-cli.js was not found beside the active Node.js installation: " + npxCli);
  }
  return spawn(process.execPath, [npxCli, ...wrangler, ...commandArgs], spawnOptions);
}

function run(commandArgs) {
  return new Promise((resolvePromise, reject) => {
    const child = spawnWrangler(commandArgs);
    let output = "";
    child.stdout.on("data", chunk => { output += chunk.toString(); });
    child.stderr.on("data", chunk => { output += chunk.toString(); });
    child.on("error", reject);
    child.on("exit", code => code === 0
      ? resolvePromise(output)
      : reject(new Error("Wrangler command failed (" + code + "):\\n" + output)));
  });
}

async function request(path, body, token, admin = false) {
  const headers = {
    "Content-Type": "application/json",
    "CF-Connecting-IP": ip
  };
  if (admin) headers.Origin = origin;
  if (token) headers.Authorization = "Bearer " + token;
  const response = await fetch(base + path, {
    method: "POST",
    headers,
    body: JSON.stringify(body)
  });
  let data = {};
  try { data = await response.json(); } catch {}
  return { status: response.status, data };
}

function assert(condition, message) {
  if (!condition) throw new Error("FAIL: " + message);
  console.log("PASS: " + message);
}

let server;
let serverOutput = "";
let adminToken = "";
let deviceToken = "";
let completed = false;

try {
  // Each run gets its own isolated state directory. Never erase a prior run at startup.
  mkdirSync(persist, { recursive: true });

  await run([
    "d1", "execute", "chappy-planb-integration-sandbox",
    "--local", "--config", config, "--persist-to", persist,
    "--file", schema
  ]);
  console.log("PASS: isolated integration D1 initialized from repository schema");

  server = spawnWrangler([
    "dev", "--local", "--config", config,
    "--ip", "127.0.0.1", "--port", port,
    "--persist-to", persist,
    "--var", "CHAPPY_ADMIN_PASSWORD:" + adminPassword
  ]);
  server.stdout.on("data", chunk => { serverOutput += chunk.toString(); });
  server.stderr.on("data", chunk => { serverOutput += chunk.toString(); });

  const deadline = Date.now() + 60000;
  let ready = false;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error("Local Worker exited early:\\n" + serverOutput);
    try {
      const health = await fetch(base + "/health", { signal: AbortSignal.timeout(3000) });
      if (health.ok) { ready = true; break; }
    } catch {}
    await new Promise(resolvePromise => setTimeout(resolvePromise, 500));
  }
  assert(ready, "isolated local Worker starts on 127.0.0.1:8788");

  const login = await request("/admin/login", { password: adminPassword }, null, true);
  assert(login.status === 200 && login.data.success && login.data.adminToken,
    "local admin authentication succeeds");
  adminToken = login.data.adminToken;

  const enroll = await request("/enroll", { password: adminPassword, label: "soft-delete local check" });
  assert(enroll.status === 200 && enroll.data.success && enroll.data.token,
    "local device enrollment succeeds");
  deviceToken = enroll.data.token;

  const rooms = [
    { room: "mother_memories", path: "/memories", key: "memories", drawer_name: "検証用の母の記憶" },
    { room: "chappy_profile", path: "/chappy-profile", key: "profile", drawer_name: "検証用のチャッピー情報" },
    { room: "fixed_rules", path: "/fixed-rules", key: "fixedRules" }
  ];
  const created = [];
  for (const room of rooms) {
    const payload = {
      action: "create",
      room: room.room,
      category: "ローカル確認",
      content: "ソフト削除専用の架空データ"
    };
    if (room.drawer_name) payload.drawer_name = room.drawer_name;
    const result = await request("/admin/records", payload, adminToken, true);
    assert(result.status === 200 && result.data.success && result.data.id,
      room.room + " record is created in isolated D1");
    created.push({ ...room, id: result.data.id });
  }

  for (const record of created) {
    const before = await request(record.path, { action: "list" }, deviceToken);
    assert(before.status === 200 &&
      before.data[record.key]?.some(item => item.id === record.id),
      record.room + " record is visible before deletion");
  }

  for (const record of created) {
    const deleted = await request("/admin/records", {
      action: "delete", room: record.room, id: record.id
    }, adminToken, true);
    assert(deleted.status === 200 && deleted.data.success && deleted.data.deletedAt,
      record.room + " delete stores a deletion timestamp");
  }

  for (const record of created) {
    const after = await request(record.path, { action: "list" }, deviceToken);
    assert(after.status === 200 &&
      !after.data[record.key]?.some(item => item.id === record.id),
      record.room + " deleted record is hidden from normal app reads");

    const listed = await request("/admin/records", {
      action: "list", room: record.room
    }, adminToken, true);
    const row = listed.data.records?.find(item => item.id === record.id);
    assert(listed.status === 200 && row && row.deleted_at && row.origin_label === "手動入力",
      record.room + " admin list retains deleted row and provenance");

    for (const action of ["update", "append", "status", "delete"]) {
      const body = { action, room: record.room, id: record.id };
      if (action === "update") Object.assign(body, {
        category: "変更禁止", content: "変更禁止",
        ...(record.drawer_name ? { drawer_name: "変更禁止" } : {})
      });
      if (action === "append") body.content = "追記禁止";
      if (action === "status") body.status = "終了";
      const blocked = await request("/admin/records", body, adminToken, true);
      assert(blocked.status === 404,
        record.room + " deleted record rejects " + action);
    }
  }

  const target = created.find(item => item.room === "mother_memories");
  for (const itemType of ["add", "correction"]) {
    const candidate = await request("/admin/pending-memory-items", {
      action: "create",
      domain: "mother",
      item_type: itemType,
      category: "ローカル確認",
      drawer_name: target.drawer_name,
      content_original: "削除済み記録への変更候補",
      target_record_id: target.id,
      source_kind: "conversation",
      origin_label: "会話から自動抽出"
    }, adminToken, true);
    assert(candidate.status === 200 && candidate.data.success && candidate.data.saved,
      itemType + " candidate is queued for a deleted target");
    const list = await request("/admin/pending-memory-items", {
      action: "list", domain: "mother"
    }, adminToken, true);
    const pending = list.data.items?.find(item =>
      item.target_record_id === target.id && item.item_type === itemType
    );
    assert(Boolean(pending), itemType + " candidate is available for isolated approval check");
    const approval = await request("/admin/pending-memory-items", {
      action: "approve", id: pending.id
    }, adminToken, true);
    assert(approval.status === 404,
      itemType + " candidate cannot modify a deleted target");
  }

  console.log("PASS: all isolated soft-delete behavior checks completed");
  completed = true;
} finally {
  if (server && server.exitCode === null) {
    if (process.platform === "win32") {
      // Wrangler starts workerd as a descendant; stop only this verification process tree.
      const stopped = spawnSync("taskkill", ["/PID", String(server.pid), "/T", "/F"], {
        stdio: "ignore",
        windowsHide: true
      });
      if (stopped.error || stopped.status !== 0) {
        throw new Error("Could not stop the isolated Wrangler process tree safely: " +
          (stopped.error?.message || "taskkill exit " + stopped.status));
      }
    } else {
      server.kill("SIGTERM");
    }
    await new Promise((resolvePromise, reject) => {
      if (server.exitCode !== null) return resolvePromise();
      const timer = setTimeout(() => reject(
        new Error("Wrangler process did not exit after process-tree cleanup.")
      ), 5000);
      server.once("exit", () => { clearTimeout(timer); resolvePromise(); });
    });
  }
  // Preserve the isolated state on failure for diagnosis; remove it after a clean run.
  if (completed) rmSync(persist, { recursive: true, force: true });
}
