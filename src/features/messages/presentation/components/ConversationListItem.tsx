import { Check, CheckCheck, Lock } from 'lucide-react';
import Link from 'next/link';

import { Avatar, Badge } from '../../../../shared/components';
import { formatRelativeTime } from '../../../../shared/utils/formatRelativeTime';
import type { ConversationSummary } from '../../domain/entities/ConversationSummary';
import { OnlineDot } from './OnlineDot';

export function ConversationListItem({ conversation }: { conversation: ConversationSummary }) {
  const showTick = conversation.isLastMessageMine && !!conversation.lastMessageText;

  return (
    <Link
      href={`/messages/${conversation.profileId}`}
      className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 shadow-card transition-colors hover:border-primary-dark"
    >
      <div className="relative">
        <Avatar src={conversation.profile.photo} name={conversation.profile.name} size={52} />
        {conversation.profile.isOnline && <OnlineDot className="absolute right-0.5 bottom-0.5" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-semibold text-ink">{conversation.profile.name}</p>
          {conversation.profile.isGold && <Badge tone="gold">Gold</Badge>}
        </div>
        {conversation.isLocked ? (
          // Free members see who wrote, never what: the backend withholds the text.
          <p className="flex items-center gap-1 truncate text-sm font-medium text-primary-dark">
            <Lock size={14} className="shrink-0" />
            <span className="truncate">
              {conversation.isLastMessageMine ? 'Subscribe to keep the conversation going' : 'New message · subscribe to read it'}
            </span>
          </p>
        ) : (
          <p className="flex items-center gap-1 truncate text-sm text-ink-muted">
            {showTick &&
              (conversation.isLastMessageRead ? (
                <CheckCheck size={14} className="shrink-0 text-primary-dark" aria-label="Read" />
              ) : (
                <Check size={14} className="shrink-0" aria-label="Sent" />
              ))}
            <span className="truncate">
              {conversation.isLastMessageMine && conversation.lastMessageText && 'You: '}
              {conversation.lastMessageText ?? 'Say hello!'}
            </span>
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        {conversation.lastMessageAt && <span className="text-xs text-ink-faint">{formatRelativeTime(conversation.lastMessageAt)}</span>}
        {conversation.unreadCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-ink">
            {conversation.unreadCount}
          </span>
        )}
      </div>
    </Link>
  );
}
