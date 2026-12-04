---
name: chat-reel
description: Make a vertical "funny chat screenshot" Short/Reel: a dark messaging-app chat where Hinglish (or any language) messages pop in one by one with typing dots, typed-out replies, timestamps, blue ticks and pop sounds, under a big title like "Every girlfriend be like 🤣". Rendered with Remotion from a plain-text chat script in ~1 minute. Use when the user asks for a chat video, WhatsApp-style chat reel, "funny chat" short, texting story, "like the ChatzyTales video", or says "use the chat reel skill".
---

# Chat reel (Remotion)

Project: this repo (locally `D:\claude\chatreel`). Example: `examples/theek-hu.mp4` (2026-12-04).

## Make a video
1. **Write the chat** in `chats/<name>.txt` (format below). If the user gives a topic only, write an ORIGINAL script:
   - 8-14 messages, 20-30 s. Relatable setup → escalation → punchline as the LAST message.
   - Short lines (most under 35 characters); send-worthy situations (gf/bf, mummy, best friend, boss, teacher).
   - Show the script to the user for approval before rendering unless they said "just do it".
   - Never copy another channel's chats word for word.
2. **Render** (from `D:\claude\chatreel`, Git Bash):
   ```
   export TEMP=D:/remotion-tmp TMP=D:/remotion-tmp
   node scripts/make.mjs chats/<name>.txt      # -> out/<name>.mp4
   ```
   For quick checks: `node scripts/parse.mjs chats/<name>.txt` then
   `npx remotion still src/index.ts ChatReel out/still.png --frame=N --scale=0.5`.
3. **Check** 3-4 frames (ffmpeg `select=eq(n\,N)` + `tile`) before handing over: nothing cut off, emoji render, punchline readable on the last frame.

## Chat script format
```
# comment
title: Every girlfriend be like 🤣     (big bold line above the chat)
caption: optional small line above title (repeatable; Hindi works)
contact: Girl Friend 😍
avatar: 👸                             (emoji or letter; default = first letter of contact)
status: online
time: 4:46 PM                          (clock; +1 min every 3 messages)
music: music/track.mp3                 (optional, file in public/)
musicVolume: 0.25
speed: 1                               (1.3 = faster pacing)

them: Sun
them: Me teri kya lagti hu 😏
me: Kya bolunga..
pause: 1.2                             (extra beat in seconds, before a punchline)
deleted: them                          ("This message was deleted" bubble)
```

## How it works
- `scripts/parse.mjs` turns the script into `src/chat.json` with all frame timings. Incoming messages show typing dots and "typing…" in the header; my messages are typed into the message bar with key clicks, then sent.
- `src/ChatReel.tsx` draws the whole 1080x1920 screen: black title area, header, doodle wallpaper, bubbles with tails, ticks that turn blue 0.7 s after sending, input bar. New bubbles grow in height so older ones scroll up smoothly.
- `scripts/sfx.py` synthesizes `public/sfx/recv.wav`, `send.wav`, `keys.wav` (original sounds).
- Fonts: Roboto + Noto Sans Devanagari + Noto Color Emoji via @remotion/google-fonts.
- `node_modules` is a junction to `D:\claude\bagrun3d\node_modules`. `remotion.config.ts` uses installed Chrome (the bundled headless shell fails with EFTYPE on this PC).

## Rules
- Generic dark chat look inspired by messaging apps: no WhatsApp logo, name or branding.
- Write "faff" in lowercase if it appears.
