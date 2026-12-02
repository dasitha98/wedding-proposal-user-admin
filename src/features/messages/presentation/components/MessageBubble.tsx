import { Check, CheckCheck, Flag } from 'lucide-react';

import { cn } from '../../../../shared/utils/cn';
import type { Message } from '../../domain/entities/Message';

interface MessageBubbleProps {
  message: Message;
  /** Offered on the other person's messages. */
  onReport?: (message: Message) => void;
}

export function MessageBubble({ message, onReport }: MessageBubbleProps) {
  const isMine = message.sender === 'me';
  return (
    <div className={cn('group flex items-center gap-2', isMine ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm',
          isMine ? 'rounded-br-md bg-linear-to-r from-primary-light to-primary text-ink' : 'rounded-bl-md bg-surface-sunken text-ink'
        )}
      >
        <p className="whitespace-pre-wrap break-words">{message.text}</p>
        <p className={cn('mt-1 flex items-center justify-end gap-1 text-[10px]', isMine ? 'text-ink/60' : 'text-ink-faint')}>
          {new Date(message.sentAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
          {isMine &&
            (message.isRead ? (
              <CheckCheck size={13} className="text-ink" aria-label="Read" />
            ) : (
              <Check size={13} aria-label="Sent" />
            ))}
        </p>
      </div>
      {!isMine && onReport && (
        <button
          onClick={() => onReport(message)}
          className="rounded-full p-1.5 text-ink-faint opacity-0 transition-opacity group-hover:opacity-100 hover:bg-surface-sunken hover:text-ink focus:opacity-100"
          aria-label="Report this message"
          title="Report this message"
        >
          <Flag size={14} />
        </button>
      )}
    </div>
  );
}
