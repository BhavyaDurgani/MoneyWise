import { spawn } from "child_process";

const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

function startProcess(name, script) {
  const proc = spawn(npmCmd, ["run", script], {
    stdio: ["inherit", "pipe", "pipe"],
    shell: isWin,
  });

  proc.stdout.on("data", (data) => {
    for (const line of data.toString().split(/\r?\n/)) {
      if (line) console.log(`[${name}] ${line}`);
    }
  });

  proc.stderr.on("data", (data) => {
    for (const line of data.toString().split(/\r?\n/)) {
      if (line) console.error(`[${name}] ${line}`);
    }
  });

  proc.on("exit", (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });

  return proc;
}

const backend = startProcess("backend", "dev:backend");
const frontend = startProcess("frontend", "dev:frontend");

function shutdown() {
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
