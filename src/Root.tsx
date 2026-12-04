import React from "react";
import { Composition } from "remotion";
import { ChatReel } from "./ChatReel";
import chat from "./chat.json";
import type { Chat } from "./types";

const data = chat as unknown as Chat;

export const Root: React.FC = () => (
  <Composition
    id="ChatReel"
    component={ChatReel}
    durationInFrames={data.frames}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{ chat: data }}
  />
);
