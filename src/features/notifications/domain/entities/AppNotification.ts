export type NotificationType =
  | 'requestReceived'
  | 'requestAccepted'
  | 'requestDeclined'
  | 'profileViewed'
  | 'paymentApproved'
  | 'paymentRejected';

/** One entry in the member's in-app notification feed. */
export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  /** The profile the notification is about, opened when it is tapped. Null for payment updates. */
  relatedProfileId: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationPage {
  items: AppNotification[];
  hasMore: boolean;
  unreadCount: number;
}
