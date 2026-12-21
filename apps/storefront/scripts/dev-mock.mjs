// Runs the mock API and Next dev server together; stops both on exit.
import { spawn } from "node:child_process";
const run = (cmd, args) => spawn(cmd, args, { stdio: "inherit", shell: process.platform === "win32" });
const mock = run("npx", ["tsx", "src/mocks/standalone.ts"]);
const web = run("npx", ["next", "dev", "-p", "3000"]);
const stop = () => { mock.kill(); web.kill(); };
process.on("SIGINT", stop); process.on("SIGTERM", stop);
web.on("exit", (c) => { mock.kill(); process.exit(c ?? 0); });
