export type Msg = {
  who: "them" | "me";
  text: string;
  /** frame the "typing" phase starts (them: dots bubble, me: text typed in the input bar) */
  typeAt: number;
  /** frame the bubble lands in the chat */
  at: number;
  /** frame the ticks turn blue (me only) */
  readAt: number;
  time: string;
  /** first bubble of a run from the same sender (gets the tail) */
  first: boolean;
  /** "deleted" shows the "This message was deleted" bubble */
  deleted?: boolean;
};

export type Chat = {
  title: string;
  caption: string[];
  contact: string;
  avatar: string;
  status: string;
  music: string | null;
  musicVolume: number;
  frames: number;
  messages: Msg[];
};
