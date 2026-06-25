const fs = require("fs");
const path = require("path");
const os = require("os");
const { execSync } = require("child_process");

const LEGACY_CACHE = path.join(
  process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"),
  "next-cache",
  "fouad"
);

function killPort(port) {
  try {
    const out = execSync(`netstat -ano | findstr :${port}`, {
      encoding: "utf8",
      stdio: ["pipe", "pipe", "ignore"],
    });
    const pids = new Set();
    for (const line of out.split("\n")) {
      const match = line.trim().match(/\s+(\d+)\s*$/);
      if (match) pids.add(match[1]);
    }
    for (const pid of pids) {
      if (pid === "0") continue;
      try {
        execSync(`taskkill /F /PID ${pid}`, { stdio: "ignore" });
      } catch {
        // already stopped
      }
    }
  } catch {
    // port free
  }
}

function removePath(target) {
  try {
    fs.rmSync(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  } catch {
    // ignore locked files; next dev will rebuild
  }
}

for (const port of [3000, 3001, 3002]) {
  killPort(port);
}

const nextDir = path.join(process.cwd(), ".next");

function isNextCacheCorrupt() {
  try {
    const runtime = path.join(nextDir, "server", "webpack-runtime.js");
    if (!fs.existsSync(runtime)) return false;
    const runtimeContent = fs.readFileSync(runtime, "utf8");
    if (!runtimeContent.includes("motion-dom")) return false;
    const motionDom = path.join(nextDir, "server", "vendor-chunks", "motion-dom.js");
    return !fs.existsSync(motionDom);
  } catch {
    return false;
  }
}

if (process.env.CLEAN_DEV === "1" || isNextCacheCorrupt()) {
  removePath(nextDir);
  removePath(LEGACY_CACHE);
  console.log(
    process.env.CLEAN_DEV === "1"
      ? "Dev environment reset (.next cache cleared, ports freed)."
      : "Corrupt .next cache detected (missing vendor chunks) — cleared automatically."
  );
} else {
  console.log("Dev ready (ports freed). Set CLEAN_DEV=1 to clear .next cache.");
}
