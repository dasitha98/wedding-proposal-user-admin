export type MessageSender = 'me' | 'them';

export interface Message {
  id: string;
  text: string;
  sender: MessageSender;
  sentAt: string;
  /** For your own messages: whether the other person has read it (read ticks). */
  isRead: boolean;
}

/** One page of a conversation, oldest message first. */
export interface ConversationThread {
  messages: Message[];
  /** More, older messages exist before `messages[0]`. */
  hasMore: boolean;
  isOtherPartyOnline: boolean;
  otherPartyLastActiveLabel: string;
}
