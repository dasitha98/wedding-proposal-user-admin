import type { ProfileSummary } from '../../../../shared/types/ProfileSummary';

export interface ConversationSummary {
  profileId: string;
  profile: ProfileSummary;
  lastMessageText: string | null;
  lastMessageAt: string | null;
  isLastMessageMine: boolean;
  /** Only meaningful when isLastMessageMine. */
  isLastMessageRead: boolean;
  unreadCount: number;
  /** The viewer isn't subscribed: lastMessageText is withheld and the thread won't open. */
  isLocked: boolean;
}
