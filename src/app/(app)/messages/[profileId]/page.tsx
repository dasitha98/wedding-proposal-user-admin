'use client';

import { ArrowLeft, Ban, Flag, MoreVertical } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use, useEffect, useMemo, useRef, useState } from 'react';

import { useAuth } from '../../../../features/auth/presentation/hooks/useAuth';
import {
  useGetConversationQuery,
  useGetConversationsQuery,
  useLazyGetConversationQuery,
  useSendMessageMutation,
} from '../../../../features/messages/data/api/messagesApi';
import type { Message } from '../../../../features/messages/domain/entities/Message';
import { ChatComposer } from '../../../../features/messages/presentation/components/ChatComposer';
import { MessageBubble } from '../../../../features/messages/presentation/components/MessageBubble';
import { OnlineDot } from '../../../../features/messages/presentation/components/OnlineDot';
import { useGetProfileQuery } from '../../../../features/profile/data/api/profileApi';
import { getFullName } from '../../../../features/profile/domain/entities/Profile';
import { BlockDialog } from '../../../../features/safety/presentation/components/BlockDialog';
import { ReportDialog } from '../../../../features/safety/presentation/components/ReportDialog';
import { LockedContentCard } from '../../../../features/subscription/presentation/components/LockedContentCard';
import { useSubscriptionPrompt } from '../../../../features/subscription/presentation/context/SubscriptionPromptContext';
import { Avatar } from '../../../../shared/components';
import { ErrorState } from '../../../../shared/components/EmptyState';
import { FullPageSpinner } from '../../../../shared/components/Spinner';

// No push transport yet, so new messages, read ticks and presence arrive by polling the newest page.
const POLLING_INTERVAL_MS = 5000;

export default function ChatPage({ params }: { params: Promise<{ profileId: string }> }) {
  const { profileId } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const { data: conversations } = useGetConversationsQuery();
  const conversation = conversations?.find((c) => c.profileId === profileId);
  // A brand-new conversation isn't in the list yet — fall back to the profile for name/photo.
  const { data: profile } = useGetProfileQuery(profileId, { skip: !!conversation });
  const name = conversation?.profile.name ?? (profile ? getFullName(profile) : 'Conversation');
  const photo = conversation?.profile.photo ?? profile?.photos.find((p) => p.uri)?.uri ?? null;

  // Messaging is a Gold feature: the backend refuses the thread to free members, so don't ask.
  const { isPaid, isPaidKnown, promptSubscription } = useSubscriptionPrompt();
  const { data, isLoading, error, refetch } = useGetConversationQuery(
    { profileId, currentUserId: user?.id ?? '' },
    { skip: !user || !isPaidKnown || !isPaid, pollingInterval: POLLING_INTERVAL_MS }
  );
  const isLocked =
    (isPaidKnown && !isPaid) || (error as { code?: string } | undefined)?.code === 'SUBSCRIPTION_REQUIRED';
  const [fetchOlder, { isFetching: isLoadingOlder }] = useLazyGetConversationQuery();
  const [sendMessage, { isLoading: isSending }] = useSendMessageMutation();

  const [olderMessages, setOlderMessages] = useState<Message[]>([]);
  const [olderHasMore, setOlderHasMore] = useState<boolean | null>(null);
  const [loadOlderError, setLoadOlderError] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState<{ kind: 'report'; messageId?: string } | { kind: 'block' } | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const messages = useMemo(() => {
    const latest = data?.messages ?? [];
    const latestIds = new Set(latest.map((m) => m.id));
    return [...olderMessages.filter((m) => !latestIds.has(m.id)), ...latest];
  }, [olderMessages, data?.messages]);
  const hasMore = olderHasMore ?? data?.hasMore ?? false;

  // Only follow new messages at the bottom — loading older history must not jump the view.
  const newestId = messages[messages.length - 1]?.id;
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [newestId]);

  const loadOlder = async () => {
    const oldest = messages[0];
    if (!user || !oldest) return;
    setLoadOlderError(null);
    try {
      const page = await fetchOlder({ profileId, currentUserId: user.id, before: oldest.id }).unwrap();
      setOlderMessages((current) => [...page.messages, ...current]);
      setOlderHasMore(page.hasMore);
    } catch (err) {
      setLoadOlderError(err instanceof Error ? err.message : 'Could not load earlier messages.');
    }
  };

  const handleSend = async (text: string) => {
    if (!user) return;
    setSendError(null);
    try {
      await sendMessage({ profileId, text, currentUserId: user.id }).unwrap();
    } catch (err) {
      if ((err as { code?: string }).code === 'SUBSCRIPTION_REQUIRED') {
        promptSubscription('messaging');
        return;
      }
      setSendError(err instanceof Error ? err.message : 'Your message could not be sent.');
    }
  };

  const status = data ? (data.isOtherPartyOnline ? 'Online now' : data.otherPartyLastActiveLabel) : '';

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card md:h-[calc(100vh-4rem)]">
      <div className="flex items-center gap-3 border-b border-border p-4">
        <Link href="/messages" className="rounded-full p-1.5 text-ink-muted hover:bg-surface-sunken md:hidden" aria-label="Back to messages">
          <ArrowLeft size={18} />
        </Link>
        <Link href={`/profiles/${profileId}`} className="relative">
          <Avatar src={photo} name={name} size={40} />
          {data?.isOtherPartyOnline && <OnlineDot className="absolute right-0 bottom-0" />}
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-ink">{name}</p>
          {status && <p className="text-xs text-ink-muted">{status}</p>}
        </div>
        <div className="relative">
          <button
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-full p-2 text-ink-muted hover:bg-surface-sunken hover:text-ink"
            aria-label="Conversation options"
            aria-expanded={menuOpen}
          >
            <MoreVertical size={18} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 z-20 mt-1 w-48 overflow-hidden rounded-xl border border-border bg-surface shadow-elevated">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setDialog({ kind: 'report' });
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-ink hover:bg-surface-sunken"
                >
                  <Flag size={14} /> Report
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setDialog({ kind: 'block' });
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-danger hover:bg-danger-tint"
                >
                  <Ban size={14} /> Block {name}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {isLocked ? (
          <div className="mx-auto flex h-full max-w-sm flex-col justify-center">
            <LockedContentCard state="subscriptionRequired" item="messaging" />
          </div>
        ) : isLoading || !isPaidKnown ? (
          <FullPageSpinner />
        ) : error ? (
          <ErrorState
            message={error instanceof Error ? error.message : "We couldn't load this conversation."}
            onRetry={refetch}
          />
        ) : (
          <div className="flex flex-col gap-3">
            {hasMore && (
              <button
                onClick={loadOlder}
                disabled={isLoadingOlder}
                className="self-center rounded-full px-4 py-1.5 text-xs font-semibold text-primary-dark hover:bg-primary-tint disabled:opacity-60"
              >
                {isLoadingOlder ? 'Loading…' : loadOlderError ? 'Couldn’t load — try again' : 'Load earlier messages'}
              </button>
            )}
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                onReport={(m) => setDialog({ kind: 'report', messageId: m.id })}
              />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {sendError && <p className="px-4 pb-1 text-xs text-danger">{sendError}</p>}
      {!isLocked && <ChatComposer onSend={handleSend} sending={isSending} />}

      {dialog?.kind === 'report' && (
        <ReportDialog
          profileId={profileId}
          profileName={name}
          messageId={dialog.messageId}
          onClose={() => setDialog(null)}
          onReported={(blocked) => {
            if (blocked) router.push('/messages');
          }}
        />
      )}
      {dialog?.kind === 'block' && (
        <BlockDialog
          profileId={profileId}
          profileName={name}
          isBlocked={false}
          onClose={() => setDialog(null)}
          onChanged={() => router.push('/messages')}
        />
      )}
    </div>
  );
}
