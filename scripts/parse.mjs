// Turns a chat script (chats/*.txt) into src/chat.json with all timings.
// Usage: node scripts/parse.mjs chats/name.txt
import fs from "node:fs";
import path from "node:path";

const FPS = 30;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function parseChat(file) {
  const raw = fs.readFileSync(file, "utf8").replace(/^﻿/, "");
  const meta = {
    title: "",
    caption: [],
    contact: "Friend",
    avatar: "",
    status: "online",
    time: "4:46 PM",
    music: null,
    musicVolume: 0.25,
    speed: 1,
  };
  const items = [];
  for (const line0 of raw.split(/\r?\n/)) {
    const line = line0.trim();
    if (!line || line.startsWith("#")) continue;
    const m = line.match(/^([a-zA-Z]+)\s*:\s?(.*)$/);
    if (!m) {
      console.warn("skipped line (no 'key:'):", line);
      continue;
    }
    const key = m[1].toLowerCase();
    const val = m[2];
    if (key === "them" || key === "me") items.push({ who: key, text: val });
    else if (key === "deleted") items.push({ who: val.trim() === "me" ? "me" : "them", text: "", deleted: true });
    else if (key === "pause") items.push({ pause: parseFloat(val) || 1 });
    else if (key === "caption") meta.caption.push(val);
    else if (key === "musicvolume") meta.musicVolume = parseFloat(val);
    else if (key === "speed") meta.speed = parseFloat(val) || 1;
    else if (key in meta) meta[key] = val;
    else console.warn("unknown key:", key);
  }

  // clock for the bubble timestamps
  let [, hh, mm, ap] = meta.time.match(/(\d+):(\d+)\s*(AM|PM)?/i) || [0, 4, 46, "PM"];
  hh = +hh; mm = +mm; ap = (ap || "PM").toUpperCase();
  const stamp = () => `${hh}:${String(mm).padStart(2, "0")} ${ap}`;
  const tick = () => {
    mm++;
    if (mm === 60) { mm = 0; hh++; if (hh === 12) ap = ap === "AM" ? "PM" : "AM"; if (hh === 13) hh = 1; }
  };

  const sp = meta.speed;
  let t = 1.0; // seconds: title is up, chat empty
  const messages = [];
  let prevWho = null;
  let count = 0;
  for (const it of items) {
    if (it.pause !== undefined) { t += it.pause; continue; }
    const len = [...it.text].length;
    const typeDur = (it.who === "them" ? clamp(0.5 + len * 0.03, 0.7, 1.8) : clamp(0.35 + len * 0.045, 0.6, 1.8)) / sp;
    const typeAt = t;
    const at = t + typeDur;
    const gap = clamp(0.35 + len * 0.02, 0.45, 1.3) / sp;
    if (count > 0 && count % 3 === 0) tick();
    count++;
    messages.push({
      who: it.who,
      text: it.text,
      deleted: !!it.deleted,
      typeAt: Math.round(typeAt * FPS),
      at: Math.round(at * FPS),
      readAt: Math.round((at + 0.7) * FPS),
      time: stamp(),
      first: prevWho !== it.who,
    });
    prevWho = it.who;
    t = at + gap;
  }
  const frames = Math.round((t + 1.8) * FPS);
  if (!meta.avatar) meta.avatar = [...meta.contact.trim()][0]?.toUpperCase() || "?";

  return {
    title: meta.title,
    caption: meta.caption,
    contact: meta.contact,
    avatar: meta.avatar,
    status: meta.status,
    music: meta.music,
    musicVolume: meta.musicVolume,
    frames,
    messages,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"))) {
  const file = process.argv[2];
  if (!file) { console.error("usage: node scripts/parse.mjs chats/name.txt"); process.exit(1); }
  const chat = parseChat(file);
  fs.writeFileSync(new URL("../src/chat.json", import.meta.url), JSON.stringify(chat, null, 2));
  console.log(`${chat.messages.length} messages, ${(chat.frames / FPS).toFixed(1)} s`);
}
