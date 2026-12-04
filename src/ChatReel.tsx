import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadRoboto } from "@remotion/google-fonts/Roboto";
import { loadFont as loadDeva } from "@remotion/google-fonts/NotoSansDevanagari";
import { loadFont as loadEmoji } from "@remotion/google-fonts/NotoColorEmoji";
import type { Chat, Msg } from "./types";

const roboto = loadRoboto("normal", { weights: ["400", "500", "700"], subsets: ["latin"] }).fontFamily;
const deva = loadDeva("normal", { weights: ["400", "700"], subsets: ["devanagari"] }).fontFamily;
const emoji = loadEmoji().fontFamily;
const FONT = `${roboto}, ${deva}, ${emoji}, sans-serif`;

// Layout (1080 x 1920)
// black area with caption + title: shorter when there is no caption
const topH = (chat: Chat) => (chat.caption.length ? 560 : 430);
const HEAD_H = 150; // contact bar
const INPUT_H = 160; // message bar at the bottom

// Generic dark chat palette
const C = {
  bg: "#0b141a",
  head: "#1f2c34",
  them: "#202c33",
  me: "#005c4b",
  text: "#e9edef",
  sub: "#8696a0",
  green: "#00a884",
  blue: "#53bdeb",
};

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// faint doodle wallpaper tile
const DOODLE = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260' fill='none' stroke='#ffffff' stroke-opacity='0.045' stroke-width='3'>
    <circle cx='40' cy='45' r='16'/>
    <path d='M150 30 l10 20 22 3 -16 15 4 22 -20-11 -20 11 4-22 -16-15 22-3z'/>
    <path d='M60 150 c0-14 22-14 22 0 c0-14 22-14 22 0 c0 16-22 28-22 28 s-22-12-22-28z'/>
    <rect x='170' y='150' width='50' height='36' rx='8'/>
    <path d='M30 230 q20-30 40 0 t40 0'/>
    <circle cx='225' cy='100' r='6'/>
    <path d='M120 110 l14 14 m0-14 l-14 14'/>
  </svg>`,
)}")`;

const Ticks: React.FC<{ read: boolean }> = ({ read }) => (
  <svg width="38" height="24" viewBox="0 0 19 12" style={{ marginLeft: 6 }}>
    <path
      d="M1 6.5 L4.5 10 L11.5 2 M7.5 9 L8.5 10 L15.5 2"
      fill="none"
      stroke={read ? C.blue : C.sub}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Tail: React.FC<{ me: boolean }> = ({ me }) => (
  <svg
    width="22"
    height="26"
    viewBox="0 0 11 13"
    style={{ position: "absolute", top: 0, [me ? "right" : "left"]: -20 }}
  >
    <path d={me ? "M0 0 H11 L0 13 Z" : "M11 0 H0 L11 13 Z"} fill={me ? C.me : C.them} />
  </svg>
);

const Bubble: React.FC<{ m: Msg }> = ({ m }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - m.at;
  const me = m.who === "me";
  // height grows so older bubbles get pushed up smoothly instead of jumping
  const grow = interpolate(local, [0, 7], [me ? 0 : 96, 900], { ...CL, easing: Easing.out(Easing.cubic) });
  const pop = spring({ frame: local, fps, config: { damping: 13, stiffness: 240, mass: 0.6 } });
  const scale = 0.6 + 0.4 * pop;
  const read = frame >= m.readAt;
  const metaW = me ? 175 : 120;

  return (
    <div
      style={{
        maxHeight: grow,
        display: "flex",
        justifyContent: me ? "flex-end" : "flex-start",
        marginTop: m.first ? 16 : 6,
        paddingLeft: me ? 0 : 34,
        paddingRight: me ? 34 : 0,
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: "relative",
          maxWidth: "76%",
          background: me ? C.me : C.them,
          color: m.deleted ? C.sub : C.text,
          fontStyle: m.deleted ? "italic" : "normal",
          borderRadius: m.first ? (me ? "22px 0 22px 22px" : "0 22px 22px 22px") : 22,
          padding: "16px 24px 16px 24px",
          fontSize: 42,
          lineHeight: 1.32,
          transform: `scale(${scale})`,
          transformOrigin: me ? "100% 0%" : "0% 0%",
          opacity: interpolate(local, [0, 3], [0, 1], CL),
          boxShadow: "0 2px 2px rgba(0,0,0,0.25)",
          wordBreak: "break-word",
        }}
      >
        {m.first ? <Tail me={me} /> : null}
        <span>{m.deleted ? "🚫 This message was deleted" : m.text}</span>
        <span style={{ display: "inline-block", width: metaW }} />
        <span
          style={{
            position: "absolute",
            right: 18,
            bottom: 10,
            display: "flex",
            alignItems: "center",
            fontSize: 26,
            fontStyle: "normal",
            color: me ? "rgba(233,237,239,0.65)" : C.sub,
          }}
        >
          {m.time}
          {me && !m.deleted ? <Ticks read={read} /> : null}
        </span>
      </div>
    </div>
  );
};

const TypingBubble: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const local = frame - from;
  const grow = interpolate(local, [0, 6], [0, 96], { ...CL, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ maxHeight: grow, display: "flex", marginTop: 16, paddingLeft: 34, flexShrink: 0 }}>
      <div
        style={{
          position: "relative",
          background: C.them,
          borderRadius: "0 22px 22px 22px",
          padding: "30px 30px",
          display: "flex",
          gap: 12,
          opacity: interpolate(local, [0, 4], [0, 1], CL),
        }}
      >
        <Tail me={false} />
        {[0, 1, 2].map((i) => {
          const ph = (frame / 30) * 7 - i * 0.9;
          const y = -Math.max(0, Math.sin(ph)) * 10;
          return (
            <div
              key={i}
              style={{
                width: 16,
                height: 16,
                borderRadius: 8,
                background: C.sub,
                opacity: 0.6 + 0.4 * (y / -10),
                transform: `translateY(${y}px)`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

const Icon: React.FC<{ d: string; size?: number; fill?: boolean }> = ({ d, size = 56, fill }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path
      d={d}
      fill={fill ? C.text : "none"}
      stroke={fill ? "none" : C.text}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Header: React.FC<{ chat: Chat; typing: boolean; top: number }> = ({ chat, typing, top }) => (
  <div
    style={{
      position: "absolute",
      top,
      left: 0,
      right: 0,
      height: HEAD_H,
      background: C.head,
      display: "flex",
      alignItems: "center",
      padding: "0 30px 0 18px",
      gap: 18,
      zIndex: 2,
    }}
  >
    <Icon d="M19 12H5 M11 6l-6 6 6 6" />
    <div
      style={{
        width: 96,
        height: 96,
        borderRadius: 48,
        background: "linear-gradient(135deg,#f6a5c0,#9b6bd6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 48,
        fontWeight: 700,
        color: "#fff",
        flexShrink: 0,
      }}
    >
      {chat.avatar}
    </div>
    <div style={{ flex: 1, minWidth: 0, marginLeft: 6 }}>
      <div style={{ fontSize: 46, fontWeight: 500, color: C.text, whiteSpace: "nowrap", overflow: "hidden" }}>
        {chat.contact}
      </div>
      <div style={{ fontSize: 30, color: typing ? C.green : C.sub, marginTop: 2 }}>
        {typing ? "typing…" : chat.status}
      </div>
    </div>
    <div style={{ display: "flex", gap: 44, alignItems: "center" }}>
      <Icon d="M15 10l5-3v10l-5-3z M3 7h12v10H3z" />
      <Icon d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" />
      <svg width="16" height="56" viewBox="0 0 4 24">
        {[5, 12, 19].map((y) => (
          <circle key={y} cx="2" cy={y} r="2" fill={C.text} />
        ))}
      </svg>
    </div>
  </div>
);

const InputBar: React.FC<{ draft: string; caret: boolean }> = ({ draft, caret }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      height: INPUT_H,
      display: "flex",
      alignItems: "center",
      gap: 16,
      padding: "0 22px 20px",
      zIndex: 2,
    }}
  >
    <div
      style={{
        flex: 1,
        minWidth: 0,
        height: 112,
        borderRadius: 56,
        background: C.head,
        display: "flex",
        alignItems: "center",
        padding: "0 34px",
        gap: 22,
      }}
    >
      <svg width="52" height="52" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9.5" fill="none" stroke={C.sub} strokeWidth="1.8" />
        <circle cx="9" cy="10" r="1.2" fill={C.sub} />
        <circle cx="15" cy="10" r="1.2" fill={C.sub} />
        <path d="M8 14.5c2 2.2 6 2.2 8 0" stroke={C.sub} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ flex: 1, minWidth: 0, display: "flex", fontSize: 42, color: draft ? C.text : C.sub }}>
        {/* shrinks to the text while it fits, then keeps the end of the text in view */}
        <div style={{ maxWidth: "100%", display: "flex", justifyContent: "flex-end", overflow: "hidden" }}>
          <span style={{ whiteSpace: "nowrap", flexShrink: 0 }}>{draft || "Message"}</span>
          {draft ? <span style={{ width: 3, flexShrink: 0, background: caret ? C.green : "transparent", marginLeft: 2 }} /> : null}
        </div>
      </div>
    </div>
    <div
      style={{
        width: 112,
        height: 112,
        borderRadius: 56,
        background: C.green,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {draft ? (
        <svg width="52" height="52" viewBox="0 0 24 24">
          <path d="M3 20l18-8L3 4l2 8-2 8z M5 12h8" fill="#fff" stroke="#fff" strokeWidth="1" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="52" height="52" viewBox="0 0 24 24">
          <rect x="9" y="3" width="6" height="11" rx="3" fill="#fff" />
          <path d="M5.5 11a6.5 6.5 0 0013 0 M12 17.5V21" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      )}
    </div>
  </div>
);

export const ChatReel: React.FC<{ chat: Chat }> = ({ chat }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const shown = chat.messages.filter((m) => frame >= m.at);
  const pending = chat.messages.find((m) => frame >= m.typeAt && frame < m.at);
  const themTyping = pending?.who === "them";
  let draft = "";
  if (pending?.who === "me" && !pending.deleted) {
    const chars = [...pending.text];
    const p = interpolate(frame, [pending.typeAt, pending.at - 4], [0, 1], CL);
    draft = chars.slice(0, Math.ceil(p * chars.length)).join("");
  }
  const caret = Math.floor(frame / 15) % 2 === 0;
  const TOP_H = topH(chat);
  const titleIn = spring({ frame, fps, config: { damping: 15, stiffness: 160 } });

  return (
    <AbsoluteFill style={{ background: "#000", fontFamily: FONT, color: C.text }}>
      {/* caption + title */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: TOP_H,
          display: "flex",
          flexDirection: "column",
          justifyContent: chat.caption.length ? "flex-end" : "center",
          alignItems: "center",
          padding: chat.caption.length ? "0 60px 44px" : "60px 60px 0",
          textAlign: "center",
        }}
      >
        {chat.caption.map((c, i) => (
          <div key={i} style={{ fontSize: 40, lineHeight: 1.35, color: "#fff", opacity: 0.92 }}>
            {c}
          </div>
        ))}
        {chat.title ? (
          <div
            style={{
              fontSize: 68,
              fontWeight: 700,
              lineHeight: 1.2,
              marginTop: chat.caption.length ? 40 : 0,
              transform: `scale(${0.85 + 0.15 * titleIn})`,
              opacity: titleIn,
            }}
          >
            {chat.title}
          </div>
        ) : null}
      </div>

      {/* chat screen */}
      <div
        style={{
          position: "absolute",
          top: TOP_H,
          left: 0,
          right: 0,
          bottom: 0,
          background: `${DOODLE}, ${C.bg}`,
          backgroundColor: C.bg,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: HEAD_H,
            left: 0,
            right: 0,
            bottom: INPUT_H,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            paddingBottom: 18,
          }}
        >
          {shown.map((m, i) => (
            <Bubble key={i} m={m} />
          ))}
          {themTyping && pending ? <TypingBubble key={`t${pending.typeAt}`} from={pending.typeAt} /> : null}
        </div>
      </div>
      <Header chat={chat} typing={themTyping} top={TOP_H} />
      <InputBar draft={draft} caret={caret} />

      {/* sound */}
      {chat.messages.map((m, i) => (
        <React.Fragment key={i}>
          {m.who === "me" && !m.deleted && m.at - m.typeAt > 4 ? (
            <Sequence from={m.typeAt} durationInFrames={m.at - m.typeAt - 2}>
              <Audio src={staticFile("sfx/keys.wav")} volume={0.35} />
            </Sequence>
          ) : null}
          <Sequence from={m.at} durationInFrames={20}>
            <Audio src={staticFile(m.who === "me" ? "sfx/send.wav" : "sfx/recv.wav")} volume={0.8} />
          </Sequence>
        </React.Fragment>
      ))}
      {chat.music ? <Audio src={staticFile(chat.music)} volume={chat.musicVolume} loop /> : null}
    </AbsoluteFill>
  );
};
