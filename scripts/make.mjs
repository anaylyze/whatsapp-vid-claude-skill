// One step: chat script -> MP4.
// Usage: node scripts/make.mjs chats/name.txt   (writes out/name.mp4)
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { parseChat } from "./parse.mjs";

const file = process.argv[2];
if (!file) { console.error("usage: node scripts/make.mjs chats/name.txt"); process.exit(1); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const chat = parseChat(path.resolve(file));
fs.writeFileSync(path.join(root, "src/chat.json"), JSON.stringify(chat, null, 2));
const name = path.basename(file).replace(/\.[^.]+$/, "");
const out = path.join(root, "out", `${name}.mp4`);
console.log(`${chat.messages.length} messages, ${(chat.frames / 30).toFixed(1)} s -> ${out}`);
execSync(`npx remotion render src/index.ts ChatReel "${out}" --codec h264 --crf 18 --concurrency 4`, { cwd: root, stdio: "inherit" });
