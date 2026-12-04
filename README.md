# Chat reel: a Claude Code skill for chat-screen Shorts

Turns a short text file into a vertical (1080x1920) "funny chat" video. Messages pop in one by one, with typing dots, replies typed into the message bar, timestamps, ticks that turn blue and pop sounds. It's built with [Remotion](https://www.remotion.dev/).

Example: [`examples/theek-hu.mp4`](examples/theek-hu.mp4) (27.6 s), made from [`chats/theek-hu.txt`](chats/theek-hu.txt).

## Setup
```
npm install
python scripts/sfx.py          # makes public/sfx/*.wav (already included)
```
To use it as a Claude Code skill, copy `skill/chat-reel/` into `~/.claude/skills/`. Then ask Claude for "a chat reel about ...".

`remotion.config.ts` points Remotion at the installed Chrome on Windows (`C:/Program Files/Google/Chrome/...`). Change or remove that line on other machines.

## Make a video
Write `chats/<name>.txt`:
```
title: Every girlfriend be like 🤣
contact: Girl Friend 😍
avatar: 👸
time: 4:46 PM

them: Sun
them: Me teri kya lagti hu 😏
me: Kya bolunga..
pause: 1.2
deleted: them
```
Then:
```
node scripts/make.mjs chats/<name>.txt     # -> out/<name>.mp4
```
Other keys:
- `caption:` adds a small line above the title (you can use it more than once).
- `status:` sets the line under the contact name.
- `music:` plays a file from `public/` under the chat, with `musicVolume:` for its level.
- `speed:` changes the pacing (1.3 is faster).

The full format is in [`skill/chat-reel/SKILL.md`](skill/chat-reel/SKILL.md).

## Files
- `scripts/parse.mjs` turns the chat script into `src/chat.json` with frame timings.
- `scripts/make.mjs` parses the script and renders the MP4.
- `src/ChatReel.tsx` draws the chat screen and animates it.
- `scripts/sfx.py` synthesizes the receive, send and key-click sounds.

The look is a generic dark chat app, with no messaging-app logo or branding.
